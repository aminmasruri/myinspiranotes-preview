#!/usr/bin/env python3
"""
MyInspiraNotes — SCORM 1.2 Exporter for Moodle LMS

Exports any single lesson (--lesson <id>) or entire topic (--topic <id>) into a
self-contained, Moodle-ready SCORM 1.2 .zip package with:
  - Valid imsmanifest.xml (SCORM 1.2, adlcp:scormtype="sco")
  - Stripped index.html containing only the selected lesson(s)
  - Filtered data/site-data.js containing only the selected lesson(s)
  - scorm-bridge.js for Moodle completion tracking, bookmarking, and quiz scores
  - Only the required assets (logos, referenced images, modular lesson packages)

Examples:
  python scripts/export_scorm.py --list
  python scripts/export_scorm.py --lesson aerobic
  python scripts/export_scorm.py --topic topic-energy-respiration
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import xml.sax.saxutils as saxutils
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_EXPORT_DIR = ROOT_DIR / "exports"
SCORM_BRIDGE_PATH = Path(__file__).resolve().parent / "scorm-bridge.js"

SCORM_STYLE_BLOCK = """  <style id="myinScormOverrides">
    body.scorm-mode #homeView,
    body.scorm-mode #sidebarHomeBtn {
      display: none !important;
    }
    body.scorm-mode #sidebarHomeLogoBtn {
      pointer-events: none;
      cursor: default;
    }
    body.scorm-mode.scorm-single-lesson .sidebar-search-wrap {
      display: none !important;
    }
    /* Player-only mode: pure slides + progress bar + Previous/Next footer */
    body.scorm-player-only .sidebar,
    body.scorm-player-only .sidebar-backdrop,
    body.scorm-player-only .top-header,
    body.scorm-player-only #homeView,
    body.scorm-player-only #landingView,
    body.scorm-player-only #bottomBarLogo {
      display: none !important;
    }
    body.scorm-player-only .app-shell,
    body.scorm-player-only .main-stage {
      width: 100% !important;
      height: 100vh !important;
      height: 100dvh !important;
      margin: 0 !important;
    }
  </style>
"""


def load_site_data() -> dict:
    data_path = ROOT_DIR / "data" / "site-data.json"
    with data_path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def collect_topic_lesson_ids(topic: dict) -> list[str]:
    ids: list[str] = []
    for lid in topic.get("lessons", []):
        if lid not in ids:
            ids.append(lid)
    for sub in topic.get("topics", []):
        for lid in collect_topic_lesson_ids(sub):
            if lid not in ids:
                ids.append(lid)
    return ids


def find_topic_by_id(topics: list[dict], target_id: str) -> dict | None:
    for topic in topics:
        if topic.get("id") == target_id:
            return topic
        found = find_topic_by_id(topic.get("topics", []), target_id)
        if found:
            return found
    return None


def filter_topic_nodes(topics: list[dict], keep_set: set[str]) -> list[dict]:
    kept: list[dict] = []
    for topic in topics:
        kept_lids = [lid for lid in topic.get("lessons", []) if lid in keep_set]
        kept_subs = filter_topic_nodes(topic.get("topics", []), keep_set)
        if kept_lids or kept_subs:
            t_copy = dict(topic)
            t_copy["open"] = True
            if kept_lids or "lessons" in topic:
                t_copy["lessons"] = kept_lids
            if kept_subs or "topics" in topic:
                t_copy["topics"] = kept_subs
            kept.append(t_copy)
    return kept


def print_topic_nodes(topics: list[dict], site_data: dict, indent: str = "  ") -> None:
    for topic in topics:
        label = "Unit" if topic.get("topics") else "Topic"
        print(f"{indent}{label}: {topic.get('id')}  —  {topic.get('title')}")
        if topic.get("topics"):
            print_topic_nodes(topic["topics"], site_data, indent + "  ")
        for lid in topic.get("lessons", []):
            lesson = site_data.get("lessons", {}).get(lid, {})
            title = lesson.get("title", lid)
            mode = lesson.get("deliveryMode", "builtin")
            slides = len(lesson.get("slides", []))
            if slides == 0 and lesson.get("packagePath"):
                lj = ROOT_DIR / str(lesson["packagePath"]).strip("/") / "lesson.json"
                if lj.is_file():
                    slides = len(json.loads(lj.read_text(encoding="utf-8")).get("slides", []))
            print(f"{indent}  - Lesson: {lid:<28} | {title} ({mode}, {slides} slides)")


def list_catalog(site_data: dict) -> None:
    print("Available Units, Topics & Lessons:")
    for subj in site_data.get("menuTree", []):
        topics = subj.get("topics", [])
        if not topics:
            continue
        print(f"\n[{subj.get('title')}] ({subj.get('id')})")
        print_topic_nodes(topics, site_data, "  ")


def find_div_block_end(html: str, start_idx: int) -> int:
    """Find the index immediately after the matching </div> for the <div> at start_idx."""
    tag_re = re.compile(r"<(/?)div\b[^>]*>", re.IGNORECASE)
    depth = 0
    for match in tag_re.finditer(html, start_idx):
        is_close = bool(match.group(1))
        if is_close:
            depth -= 1
            if depth == 0:
                return match.end()
        else:
            depth += 1
    raise ValueError(f"Unbalanced <div> starting at index {start_idx}")


def strip_unselected_decks(index_html: str, keep_lesson_ids: set[str]) -> str:
    """Remove all <div class=\"chapter-deck\" data-chapter-deck=\"...\"> blocks not in keep_lesson_ids."""
    deck_start_re = re.compile(
        r'<div\b[^>]*\bclass="[^"]*\bchapter-deck\b[^"]*"[^>]*\bdata-chapter-deck="([^"]+)"[^>]*>',
        re.IGNORECASE,
    )
    out_parts: list[str] = []
    cursor = 0
    for match in deck_start_re.finditer(index_html):
        start = match.start()
        if start < cursor:
            continue
        end = find_div_block_end(index_html, start)
        deck_id = match.group(1)
        out_parts.append(index_html[cursor:start])
        if deck_id in keep_lesson_ids:
            out_parts.append(index_html[start:end])
        cursor = end
    out_parts.append(index_html[cursor:])
    return "".join(out_parts)


def collect_local_asset_paths(html_text: str, filtered_data: dict) -> set[str]:
    """Find local file paths referenced in the stripped HTML or filtered lesson JSON."""
    candidates: set[str] = set()

    # 1. Scan HTML src / href / xlink:href attributes
    attr_re = re.compile(r'\b(?:src|href|xlink:href)=["\']([^"\']+)["\']', re.IGNORECASE)
    for m in attr_re.finditer(html_text):
        raw = m.group(1).strip()
        if not raw or raw.startswith(("http://", "https://", "data:", "#", "mailto:", "javascript:")):
            continue
        clean = raw.split("?", 1)[0].split("#", 1)[0].lstrip("./")
        if clean:
            candidates.add(clean)

    # 2. Scan branding logos
    branding = filtered_data.get("branding", {})
    for key in ("sidebarLogo", "headerLogo", "footerLogo"):
        val = str(branding.get(key) or "").strip().lstrip("./")
        if val:
            candidates.add(val)

    # 3. Scan lesson JSON for any local asset filenames (png/jpg/jpeg/gif/svg/webp)
    json_blob = json.dumps(filtered_data)
    for m in re.finditer(r'"([A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|gif|svg|webp))"', json_blob, re.IGNORECASE):
        raw = m.group(1).strip()
        if not raw.startswith(("http://", "https://", "data:")):
            candidates.add(raw.lstrip("./"))

    # Filter to existing files under ROOT_DIR (excluding files generated dynamically)
    dynamic_files = {"index.html", "data/site-data.js", "scorm-bridge.js", "imsmanifest.xml"}
    existing: set[str] = set()
    for rel in candidates:
        if rel in dynamic_files:
            continue
        path = (ROOT_DIR / rel).resolve()
        try:
            path.relative_to(ROOT_DIR)
        except ValueError:
            continue
        if path.is_file():
            existing.add(rel.replace("\\", "/"))

    # 4. Include entire modular package folders for package/iframe-deck lessons
    for lesson in filtered_data.get("lessons", {}).values():
        pkg_path = str(lesson.get("packagePath") or "").strip().strip("/")
        if pkg_path:
            pkg_dir = (ROOT_DIR / pkg_path).resolve()
            if pkg_dir.is_dir():
                for file_path in pkg_dir.rglob("*"):
                    if file_path.is_file():
                        rel = file_path.relative_to(ROOT_DIR).as_posix()
                        existing.add(rel)

    return existing


def count_slides_and_quizzes(filtered_data: dict, stripped_html: str) -> tuple[int, int]:
    total_slides = 0
    total_quizzes = 0
    for lid, lesson in filtered_data.get("lessons", {}).items():
        slides = lesson.get("slides", [])
        if slides:
            total_slides += len(slides)
            for s in slides:
                total_quizzes += len(s.get("quizBank") or [])
        else:
            # Modular package: check lesson.json inside packagePath
            pkg_path = str(lesson.get("packagePath") or "").strip().strip("/")
            if pkg_path:
                lj = ROOT_DIR / pkg_path / "lesson.json"
                if lj.is_file():
                    pkg_data = json.loads(lj.read_text(encoding="utf-8"))
                    pkg_slides = pkg_data.get("slides", [])
                    total_slides += len(pkg_slides)
                    for s in pkg_slides:
                        total_quizzes += len(s.get("quizBank") or [])
    if total_slides == 0:
        total_slides = max(1, len(re.findall(r'<section\b[^>]*\bclass="[^"]*\bslide\b', stripped_html)))
    return total_slides, total_quizzes


def build_imsmanifest(identifier: str, title: str, file_list: list[str]) -> str:
    safe_id = re.sub(r"[^A-Za-z0-9_.-]", "_", identifier)
    safe_title = saxutils.escape(title)
    files_xml = "\n".join(
        f'      <file href="{saxutils.escape(rel)}" />' for rel in sorted(file_list)
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="{safe_id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG_{safe_id}">
    <organization identifier="ORG_{safe_id}">
      <title>{safe_title}</title>
      <item identifier="ITEM_{safe_id}" identifierref="RES_{safe_id}" isvisible="true">
        <title>{safe_title}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_{safe_id}" type="webcontent" adlcp:scormtype="sco" href="index.html">
{files_xml}
    </resource>
  </resources>
</manifest>
"""


def build_filtered_site_data(
    site_data: dict, lesson_ids: list[str]
) -> tuple[dict, str, str]:
    keep_set = set(lesson_ids)
    filtered_lessons = {
        lid: site_data["lessons"][lid]
        for lid in lesson_ids
        if lid in site_data.get("lessons", {})
    }
    if not filtered_lessons:
        raise ValueError(f"No matching lessons found for: {lesson_ids}")

    filtered_menu = []
    for subj in site_data.get("menuTree", []):
        kept_topics = filter_topic_nodes(subj.get("topics", []), keep_set)
        if kept_topics:
            s_copy = dict(subj)
            s_copy["open"] = True
            s_copy["topics"] = kept_topics
            filtered_menu.append(s_copy)

    filtered_data = {
        "version": site_data.get("version", 3),
        "updatedAt": site_data.get("updatedAt", ""),
        "theme": site_data.get("theme", {}),
        "branding": site_data.get("branding", {}),
        "security": site_data.get("security", {}),
        "menuTree": filtered_menu,
        "lessons": filtered_lessons,
    }

    first_id = lesson_ids[0]
    first_lesson = filtered_lessons[first_id]
    if len(lesson_ids) == 1:
        pkg_title = first_lesson.get("title", first_id)
        pkg_slug = first_lesson.get("slug", first_id)
    else:
        topic_title = (
            filtered_menu[0]["topics"][0]["title"]
            if filtered_menu and filtered_menu[0].get("topics")
            else first_lesson.get("title", first_id)
        )
        pkg_title = topic_title
        pkg_slug = re.sub(r"[^a-z0-9]+", "-", topic_title.lower()).strip("-")

    return filtered_data, pkg_title, pkg_slug


def export_scorm(
    lesson_ids: list[str],
    output_path: Path | None = None,
    custom_title: str | None = None,
    player_only: bool | None = None,
) -> Path:
    site_data = load_site_data()
    filtered_data, default_title, pkg_slug = build_filtered_site_data(site_data, lesson_ids)
    pkg_title = custom_title or default_title
    is_single_lesson = len(lesson_ids) == 1
    if player_only is None:
        player_only = is_single_lesson

    # 1. Prepare stripped index.html
    raw_index = (ROOT_DIR / "index.html").read_text(encoding="utf-8")
    stripped_html = strip_unselected_decks(raw_index, set(lesson_ids))

    # Strip cache-busting query strings so Moodle serves clean relative filenames
    stripped_html = re.sub(r'(styles\.css|data/site-data\.js|app\.js)\?v=[^"\']+', r"\1", stripped_html)

    # Update <title>
    site_name = (filtered_data.get("branding") or {}).get("siteName", "MyInspiraNotes")
    stripped_html = re.sub(
        r"<title>.*?</title>",
        f"<title>{saxutils.escape(pkg_title)} — {saxutils.escape(site_name)}</title>",
        stripped_html,
        count=1,
        flags=re.S,
    )

    # Add scorm-mode body classes & remove home-mode from appShell
    body_class_list = ["scorm-mode"]
    if is_single_lesson:
        body_class_list.append("scorm-single-lesson")
    if player_only:
        body_class_list.append("scorm-player-only")
    body_classes = " ".join(body_class_list)
    stripped_html = stripped_html.replace("<body>", f'<body class="{body_classes}">', 1)
    stripped_html = stripped_html.replace('<div class="app-shell home-mode" id="appShell">', '<div class="app-shell" id="appShell">', 1)

    # Inject SCORM CSS overrides before </head>
    stripped_html = stripped_html.replace("</head>", f"{SCORM_STYLE_BLOCK}</head>", 1)

    # Compute slide & quiz counts for SCORM completion & score reporting
    total_slides, total_quizzes = count_slides_and_quizzes(filtered_data, stripped_html)
    scorm_cfg = {
        "startChapter": lesson_ids[0],
        "startSlide": 0,
        "collapseSidebar": is_single_lesson,
        "totalSlides": total_slides,
        "totalQuizQuestions": total_quizzes,
        "packageTitle": pkg_title,
    }

    scorm_scripts = (
        f"  <script>window.MYIN_SCORM_MODE = true; window.MYIN_SCORM_CONFIG = {json.dumps(scorm_cfg)};</script>\n"
        f'  <script src="scorm-bridge.js"></script>\n'
        f'  <script src="data/site-data.js"></script>\n'
        f'  <script src="app.js" defer></script>'
    )
    stripped_html = re.sub(
        r'\s*<script src="data/site-data\.js"></script>\s*<script src="app\.js" defer></script>',
        "\n" + scorm_scripts,
        stripped_html,
        count=1,
    )

    # 2. Prepare filtered data/site-data.js
    site_data_js = (
        "window.MYIN_DEFAULT_DATA = "
        + json.dumps(filtered_data, ensure_ascii=False, indent=2)
        + ";\n"
    )

    # 3. Collect all static files to bundle
    asset_files = collect_local_asset_paths(stripped_html, filtered_data)
    # Ensure core stylesheets and scripts are always bundled
    asset_files.update({"styles.css", "app.js"})

    all_manifest_files = sorted(
        asset_files | {"index.html", "data/site-data.js", "scorm-bridge.js"}
    )
    manifest_xml = build_imsmanifest(f"MYIN_{pkg_slug}", pkg_title, all_manifest_files)

    # 4. Write SCORM 1.2 .zip
    if output_path is None:
        DEFAULT_EXPORT_DIR.mkdir(parents=True, exist_ok=True)
        output_path = DEFAULT_EXPORT_DIR / f"scorm-{pkg_slug}.zip"
    else:
        output_path.parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("imsmanifest.xml", manifest_xml)
        zf.writestr("index.html", stripped_html)
        zf.writestr("data/site-data.js", site_data_js)
        zf.write(SCORM_BRIDGE_PATH, "scorm-bridge.js")
        for rel in sorted(asset_files):
            zf.write(ROOT_DIR / rel, rel)

    print(f"Exported SCORM 1.2 package: {output_path}")
    print(f"  Title:   {pkg_title}")
    print(f"  Mode:    {'player-only (slides + nav footer)' if player_only else 'full shell (sidebar + header + slides)'}")
    print(f"  Lessons: {', '.join(lesson_ids)}")
    print(f"  Slides:  {total_slides} | Quiz Qs: {total_quizzes}")
    print(f"  Files:   {len(all_manifest_files) + 1} (including imsmanifest.xml)")
    print(f"  Size:    {output_path.stat().st_size / 1024:.1f} KB")
    return output_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Export MyInspiraNotes lesson/topic as SCORM 1.2 .zip for Moodle.")
    parser.add_argument("--list", action="store_true", help="List available topics and lessons")
    parser.add_argument("--lesson", help="Export a single lesson ID (e.g., aerobic, wave-properties)")
    parser.add_argument("--topic", help="Export all lessons in a topic ID (e.g., topic-energy-respiration)")
    parser.add_argument("--output", help="Optional output .zip path")
    parser.add_argument("--title", help="Optional custom package title in Moodle")
    mode_group = parser.add_mutually_exclusive_group()
    mode_group.add_argument(
        "--player-only",
        action="store_true",
        help="Export only the slide player (hides sidebar & top header; default for single lessons)",
    )
    mode_group.add_argument(
        "--with-shell",
        action="store_true",
        help="Include sidebar & top header (default for multi-lesson topics)",
    )
    args = parser.parse_args()

    site_data = load_site_data()
    if args.list:
        list_catalog(site_data)
        return 0

    if not args.lesson and not args.topic:
        parser.error("Provide --lesson <id>, --topic <id>, or --list.")

    lesson_ids: list[str] = []
    custom_title = args.title

    if args.lesson:
        if args.lesson not in site_data.get("lessons", {}):
            print(f"Error: Lesson '{args.lesson}' not found. Run --list to see IDs.", file=sys.stderr)
            return 1
        lesson_ids = [args.lesson]
    elif args.topic:
        found_topic = None
        for subj in site_data.get("menuTree", []):
            found_topic = find_topic_by_id(subj.get("topics", []), args.topic)
            if found_topic:
                break
        if not found_topic:
            print(f"Error: Topic '{args.topic}' not found. Run --list to see IDs.", file=sys.stderr)
            return 1
        lesson_ids = collect_topic_lesson_ids(found_topic)
        if not custom_title:
            custom_title = found_topic.get("title")

    out_path = Path(args.output) if args.output else None
    player_only_flag = True if args.player_only else (False if args.with_shell else None)
    export_scorm(
        lesson_ids,
        output_path=out_path,
        custom_title=custom_title,
        player_only=player_only_flag,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
