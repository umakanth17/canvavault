import html

PALETTES: dict[str, tuple[str, str, str, str]] = {
    "social-media": ("#6D28D9", "#EDE9FE", "#DDD6FE", "#4C1D95"),
    "presentations": ("#5B21B6", "#F3E8FF", "#C4B5FD", "#1F2937"),
    "resumes": ("#4C1D95", "#F8FAFC", "#E9D5FF", "#1E1B4B"),
    "digital-planners": ("#7C3AED", "#FAF5FF", "#E9D5FF", "#3B0764"),
    "branding": ("#6D28D9", "#F5F3FF", "#C4B5FD", "#1F2937"),
    "marketing": ("#7E22CE", "#FDF4FF", "#E9D5FF", "#3B0764"),
}


def render_template_preview_svg(slug: str, title: str, category_slug: str, idx: int) -> str:
    primary, bg_soft, accent, ink = PALETTES.get(category_slug, ("#6D28D9", "#EDE9FE", "#C4B5FD", "#1F2937"))
    safe_title = html.escape(title[:38])
    safe_cat = html.escape(category_slug.replace("-", " ").title())
    variant = idx % 3

    if variant == 1:
        # Multi-slide / card grid preview
        mockup = f"""
        <rect x="64" y="96" width="210" height="270" rx="18" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="84" y="118" width="170" height="105" rx="12" fill="{bg_soft}"/>
        <circle cx="169" cy="170" r="30" fill="{primary}" opacity="0.18"/>
        <rect x="84" y="242" width="130" height="14" rx="7" fill="{ink}" opacity="0.85"/>
        <rect x="84" y="266" width="160" height="10" rx="5" fill="#9CA3AF"/>
        <rect x="84" y="286" width="110" height="10" rx="5" fill="#D1D5DB"/>
        <rect x="84" y="318" width="88" height="28" rx="9" fill="{primary}"/>

        <rect x="296" y="76" width="240" height="310" rx="20" fill="#FFFFFF" stroke="{accent}" stroke-width="2.5"/>
        <rect x="318" y="98" width="196" height="130" rx="14" fill="{primary}"/>
        <rect x="336" y="120" width="90" height="16" rx="8" fill="#FFFFFF" opacity="0.35"/>
        <rect x="336" y="148" width="145" height="22" rx="8" fill="#FFFFFF" opacity="0.92"/>
        <rect x="336" y="180" width="110" height="12" rx="6" fill="#EDE9FE" opacity="0.8"/>
        <rect x="318" y="248" width="170" height="16" rx="7" fill="{ink}"/>
        <rect x="318" y="274" width="196" height="10" rx="5" fill="#9CA3AF"/>
        <rect x="318" y="294" width="150" height="10" rx="5" fill="#D1D5DB"/>
        <rect x="318" y="328" width="196" height="36" rx="10" fill="{bg_soft}"/>

        <rect x="558" y="110" width="180" height="250" rx="18" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="578" y="132" width="140" height="90" rx="12" fill="{accent}" opacity="0.5"/>
        <rect x="578" y="240" width="120" height="12" rx="6" fill="{ink}"/>
        <rect x="578" y="262" width="136" height="10" rx="5" fill="#9CA3AF"/>
        <rect x="578" y="282" width="98" height="10" rx="5" fill="#D1D5DB"/>
        <rect x="578" y="312" width="90" height="26" rx="8" fill="{primary}" opacity="0.85"/>
        """
    elif variant == 2:
        # Detailed workspace / editor layout preview
        mockup = f"""
        <rect x="70" y="78" width="660" height="330" rx="22" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="70" y="78" width="150" height="330" rx="22" fill="#F8F9FC"/>
        <rect x="92" y="106" width="106" height="16" rx="8" fill="{primary}" opacity="0.22"/>
        <rect x="92" y="140" width="90" height="12" rx="6" fill="#CBD5E1"/>
        <rect x="92" y="166" width="104" height="12" rx="6" fill="#CBD5E1"/>
        <rect x="92" y="192" width="80" height="12" rx="6" fill="#CBD5E1"/>
        <rect x="92" y="232" width="106" height="64" rx="12" fill="{bg_soft}"/>
        <rect x="92" y="312" width="106" height="64" rx="12" fill="{accent}" opacity="0.35"/>

        <rect x="248" y="104" width="454" height="170" rx="16" fill="{primary}"/>
        <circle cx="634" cy="160" r="48" fill="#FFFFFF" opacity="0.14"/>
        <circle cx="660" cy="215" r="34" fill="{accent}" opacity="0.45"/>
        <rect x="276" y="132" width="120" height="20" rx="10" fill="#FFFFFF" opacity="0.25"/>
        <rect x="276" y="168" width="280" height="24" rx="8" fill="#FFFFFF"/>
        <rect x="276" y="204" width="220" height="14" rx="7" fill="#EDE9FE"/>

        <rect x="248" y="294" width="218" height="90" rx="14" fill="{bg_soft}"/>
        <rect x="268" y="316" width="130" height="14" rx="6" fill="{ink}"/>
        <rect x="268" y="340" width="165" height="10" rx="5" fill="#6B7280"/>

        <rect x="484" y="294" width="218" height="90" rx="14" fill="#F8F9FC" stroke="#E5E7EB" stroke-width="1.5"/>
        <rect x="504" y="316" width="110" height="14" rx="6" fill="{primary}"/>
        <rect x="504" y="340" width="165" height="10" rx="5" fill="#6B7280"/>
        """
    else:
        # Clean cover showcase preview
        mockup = f"""
        <rect x="85" y="84" width="380" height="310" rx="22" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="108" y="108" width="334" height="176" rx="16" fill="{primary}"/>
        <circle cx="386" cy="158" r="54" fill="#FFFFFF" opacity="0.15"/>
        <circle cx="408" cy="222" r="38" fill="{accent}" opacity="0.5"/>
        <rect x="132" y="134" width="112" height="24" rx="12" fill="#FFFFFF" opacity="0.22"/>
        <rect x="132" y="176" width="220" height="24" rx="8" fill="#FFFFFF"/>
        <rect x="132" y="212" width="165" height="14" rx="7" fill="#EDE9FE"/>
        <rect x="108" y="306" width="190" height="16" rx="7" fill="{ink}"/>
        <rect x="108" y="334" width="280" height="12" rx="6" fill="#9CA3AF"/>
        <rect x="108" y="356" width="210" height="12" rx="6" fill="#D1D5DB"/>

        <rect x="488" y="84" width="226" height="146" rx="18" fill="#FFFFFF" stroke="{accent}" stroke-width="2"/>
        <rect x="508" y="106" width="186" height="72" rx="12" fill="{bg_soft}"/>
        <rect x="508" y="192" width="120" height="12" rx="6" fill="{ink}"/>

        <rect x="488" y="248" width="226" height="146" rx="18" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <rect x="508" y="270" width="84" height="84" rx="14" fill="{primary}" opacity="0.16"/>
        <rect x="606" y="280" width="90" height="14" rx="6" fill="{ink}"/>
        <rect x="606" y="304" width="76" height="10" rx="5" fill="#9CA3AF"/>
        <rect x="606" y="326" width="84" height="24" rx="8" fill="{primary}"/>
        """

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img" aria-label="{safe_title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{bg_soft}"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#bg)"/>
  <circle cx="720" cy="70" r="140" fill="{accent}" opacity="0.18"/>
  <circle cx="80" cy="440" r="160" fill="{primary}" opacity="0.08"/>
  {mockup}
  <rect x="40" y="22" width="170" height="32" rx="16" fill="{primary}"/>
  <text x="125" y="43" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" fill="#FFFFFF">{safe_cat}</text>
  <rect x="40" y="432" width="720" height="44" rx="12" fill="#FFFFFF" fill-opacity="0.92" stroke="#E5E7EB"/>
  <text x="60" y="459" font-family="Poppins, Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="{ink}">{safe_title}</text>
  <text x="740" y="459" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" fill="{primary}">Editable in Canva · Preview {idx + 1}</text>
</svg>"""
