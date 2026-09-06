#!/usr/bin/env python3
"""Generates SEO/GEO landing + guide pages from products.js (accurate prices).

Run: python3 scripts/gen_guide_pages.py
Output: wholesale.html, khussa-price-in-pakistan.html, ladies-khussa-online-pakistan.html,
kids-khussa-online-pakistan.html, mens-chappal-and-sandals-online.html,
mens-loafers-online-pakistan.html, shoe-size-guide-pakistan.html,
khussa-vs-chappal-vs-jutti.html, bridal-and-wedding-shoes-online.html,
comfortable-slippers-pakistan.html
"""
import re, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://mashrafshoes.store"
PINTEREST = '<meta name="p:domain_verify" content="91c137f4a89057e716103e1a3fd86f19"/>'

def load_products():
    js = open(os.path.join(ROOT, 'products.js')).read()
    idx = [m.start() for m in re.finditer(r'\n  \{\n    id:', js)]
    idx.append(len(js))
    out = []
    for i in range(len(idx) - 1):
        blk = js[idx[i]:idx[i + 1]]
        g = lambda p: (lambda m: m.group(1).strip() if m else None)(re.search(p, blk, re.S))
        im = re.search(r'images:\s*\[\s*"([^"]+)"', blk, re.S)
        out.append({
            'name': g(r'name:\s*"([^"]+)"'),
            'price': int(g(r'price:\s*(\d+)') or 0),
            'old': int(g(r'oldPrice:\s*(\d+)') or 0),
            'slug': g(r'pageUrl:\s*"([^"]+)"'),
            'img': im.group(1) if im else None,
        })
    return {p['slug']: p for p in out if p['slug']}

PRODUCTS = load_products()
rs = lambda n: "Rs. {:,}".format(n)

def tile_grid(items):
    out = ['<div class="grid">']
    for pslug, dest, label in items:
        p = PRODUCTS[pslug]
        out.append('<a class="card" href="{d}"><img src="{i}" alt="{l}  -  online Pakistan" loading="lazy"><div class="cname">{l}</div></a>'.format(
            d=dest, i=p['img'], l=label))
    out.append('</div>')
    return '\n'.join(out)

def cards_for(slugs):
    cards, missing = [], []
    for s in slugs:
        p = PRODUCTS.get(s)
        if not p:
            missing.append(s); continue
        old = '<span class="old">was {}</span>'.format(rs(p['old'])) if p['old'] else ''
        cards.append(
            '<a class="card" href="{}">'
            '<img src="{}" alt="{}  -  online in Pakistan" loading="lazy">'
            '<div class="cname">{}</div><div class="cprice">{} {}</div></a>'.format(
                s, p['img'], p['name'], p['name'], rs(p['price']), old))
    if missing:
        print('WARN missing products:', missing)
    return '\n'.join(cards)

GUIDES_NAV = [
    ("Khussa Prices", "khussa-price-in-pakistan"),
    ("Ladies Khussa", "ladies-khussa-online-pakistan"),
    ("Kids Khussa", "kids-khussa-online-pakistan"),
    ("Men's Chappal & Sandals", "mens-chappal-and-sandals-online"),
    ("Men's Loafers", "mens-loafers-online-pakistan"),
    ("Slippers", "comfortable-slippers-pakistan"),
    ("Bridal & Wedding", "bridal-and-wedding-shoes-online"),
    ("Shoe Size Guide", "shoe-size-guide-pakistan"),
    ("Khussa vs Chappal vs Jutti", "khussa-vs-chappal-vs-jutti"),
    ("Wholesale & Agents", "wholesale"),
]
nav_html = '\n'.join('<a href="{u}">{t}</a>'.format(t=t, u=u) for t, u in GUIDES_NAV)
NAV_BLOCK = '<div class="g-nav">{}</div>'.format(nav_html)

CSS = """
:root{ color-scheme:light; --bg:#FBFAF7; --white:#FFF; --ink:#1A1A18; --soft:rgba(26,26,24,.68); --green:#1B5E43; --line:rgba(26,26,24,.10); --serif:Georgia,'Times New Roman',serif; --sans:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif; }
*{ box-sizing:border-box; margin:0; padding:0; }
body{ background:var(--bg); color:var(--ink); font-family:var(--sans); line-height:1.7; }
.wrap{ max-width:1080px; margin:0 auto; padding:0 20px; }
header.top{ padding:20px 0; border-bottom:1px solid var(--line); }
header.top .wrap{ display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
.brand{ font-family:var(--serif); font-size:20px; font-weight:700; text-decoration:none; color:var(--ink); }
.brand em{ font-style:normal; color:var(--green); }
header.top nav a{ font-size:13.5px; font-weight:600; color:var(--soft); text-decoration:none; margin-left:18px; }
header.top nav a:hover{ color:var(--green); }
.crumbs{ font-size:12px; color:var(--soft); padding:14px 0 4px; }
.crumbs a{ color:inherit; text-decoration:none; }
.crumbs b{ color:var(--green); font-weight:600; }
main{ padding:8px 0 30px; }
h1{ font-family:var(--serif); font-size:clamp(26px,3.6vw,38px); line-height:1.15; margin:8px 0 10px; }
.lede{ font-size:16px; color:var(--soft); max-width:820px; }
h2{ font-family:var(--serif); font-size:22px; margin:28px 0 8px; }
h3{ font-size:16px; margin:16px 0 4px; }
p,li{ color:rgba(26,26,24,.86); font-size:15px; }
ul{ padding-left:22px; margin:6px 0; }
.grid{ display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:14px; margin:14px 0; }
.card{ background:var(--white); border:1px solid var(--line); border-radius:12px; padding:10px; text-decoration:none; color:var(--ink); transition:border-color .2s; }
.card:hover{ border-color:var(--green); }
.card img{ width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:8px; background:#eee; }
.cname{ font-size:13.5px; font-weight:600; margin-top:8px; }
.cprice{ font-size:15px; color:var(--green); font-weight:700; margin-top:2px; }
.cprice .old{ color:var(--soft); font-size:12px; font-weight:400; text-decoration:line-through; margin-left:6px; }
.order-box{ background:var(--white); border:1px solid var(--line); border-left:4px solid var(--green); border-radius:12px; padding:16px 18px; margin:22px 0; }
.order-box a{ color:var(--green); font-weight:600; }
.faq{ border-top:1px solid var(--line); padding:10px 0 4px; margin-top:14px; }
.faq details{ padding:6px 0; }
.faq summary{ font-weight:700; cursor:pointer; font-size:15px; color:var(--ink); }
.faq details p{ margin:6px 0 10px; }
.g-nav{ display:flex; flex-wrap:wrap; gap:6px 4px; justify-content:center; padding:16px 0; border-top:1px solid var(--line); margin-top:28px; }
.g-nav a{ font-size:12.5px; font-weight:600; color:var(--soft); text-decoration:none; border:1px solid var(--line); padding:6px 12px; border-radius:999px; background:var(--white); }
.g-nav a:hover{ border-color:var(--green); color:var(--green); }
.tbl{ width:100%; border-collapse:collapse; margin:12px 0; background:var(--white); font-size:14px; }
.tbl th,.tbl td{ border:1px solid var(--line); padding:8px 10px; text-align:left; }
.tbl th{ background:var(--green); color:#fff; }
footer.site{ padding:26px 0 36px; text-align:center; border-top:1px solid var(--line); font-size:12px; color:rgba(26,26,24,.55); margin-top:10px; }
footer.site a{ color:var(--soft); text-decoration:none; }
@media (max-width:640px){ header.top nav a{ margin-left:0; margin-right:14px; } }
"""

def faq_ld(faqs):
    items = [{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faqs]
    return json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":items})

def build(spec):
    title = spec['title']
    faqs = spec.get('faqs', [])
    faq_html = ''
    if faqs:
        faq_html = '<section class="faq"><h2>{}</h2>'.format(spec.get('faq_heading', 'Common Questions'))
        for q, a in faqs:
            faq_html += '<details><summary>{}</summary><p>{}</p></details>'.format(q, a)
        faq_html += '</section>'
    extra = spec.get('extra', '')
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}/{slug}">
{PINTEREST}
<meta name="robots" content="index, follow">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}/{slug}">
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="index">M Ashraf <em>Shoes</em></a>
  <nav><a href="index">Shop</a><a href="wholesale">Wholesale</a><a href="return-policy">Returns</a><a href="index#contact">Contact</a></nav>
</div></header>
<div class="wrap">
  <div class="crumbs"><a href="index">Home</a> &rsaquo; <b>{crumb}</b></div>
  <h1>{h1}</h1>
  <p class="lede">{lede}</p>
  {body}
  {faq_html}
  {extra}
  <div class="order-box"><b>How to order:</b> open any product above and press <b>Add to Cart</b>, or send your name, city and item via the <a href="index#contact">inquiry form</a> or <a href="mailto:info@mashrafshoes.store">info@mashrafshoes.store</a>. We deliver with Cash on Delivery to Karachi, Lahore, Islamabad, Rawalpindi, Taxila, Peshawar, Faisalabad, Multan and all of Pakistan. Size exchanges follow our <a href="return-policy">Return &amp; Exchange Policy</a>.</div>
  <nav class="g-nav">More: {nav}</nav>
</div>
<footer class="site"><div class="wrap"><a href="sitemap">All Products</a> &middot; <a href="sitemap.xml">XML Sitemap</a> &middot; &copy; M Ashraf Shoes Pakistan &middot; Cash on Delivery &middot; Nationwide Shipping</div></footer>
</body>
</html>""".format(
        title=title, desc=spec['desc'], SITE=SITE, slug=spec['slug'],
        PINTEREST=PINTEREST, ld=faq_ld(faqs), CSS=CSS,
        crumb=spec.get('crumb', spec['slug'].replace('-', ' ').title()),
        h1=spec['h1'], lede=spec['lede'], body=spec['body'], faq_html=faq_html,
        extra=extra, nav=nav_html)

def write(slug, html):
    open(os.path.join(ROOT, slug + '.html'), 'w').write(html)
    print('wrote', slug + '.html')

KHUSSA_LADIES = ['product-green-golden-embroidered-ladies-khussa', 'product-stone-bead-embroidered-ladies-khussa', 'product-women-jali-khussa']
KHUSSA_KIDS = ['product-colorful-embroidered-kids-khussa-for-girls', 'product-green-embroidered-kids-girls-khussa']
ALL_KHUSSA = KHUSSA_LADIES + KHUSSA_KIDS
MEN_CHAPPAL = ['product-peshawari-chappal', 'product-mens-brown-casual-chappal', 'product-mens-brown-criss-cross-sandal', 'product-perforated-cross-strap-sandals', 'product-mens-comfort-strap-sandals', 'product-mens-cargo-sandals']
LOAFERS = ['product-premium-loafers', 'product-mens-horsebit-buckle-loafers', 'product-black-horsebit-tassel-loafers']
SLIPPERS = ['product-medicated-comfort-slippers', 'product-ladies-comfort-slippers', 'product-faux-fur-slide-sandals']
KIDS_ALL = KHUSSA_KIDS + ['product-kids-cargo-sandals', 'product-grey-kids-teens-casual-chappal']
BRIDAL = ['product-red-golden-stone-bridal-sandal'] + KHUSSA_LADIES + ['product-kare-embellished-sandals']

specs = []

specs.append(dict(
    slug='wholesale', crumb='Wholesale & Agents',
    title='Wholesale Khussa, Chappal & Shoes in Pakistan | M Ashraf Shoes',
    desc="Wholesale khussa, chappal, sandals, loafers and slippers for resellers and agents in Pakistan. Buy in bulk or become our agent  -  request the price list.",
    h1='Wholesale Shoes, Khussa & Chappal in Pakistan  -  Resellers & Agents',
    lede='If you run a shoe shop, online store or sell to friends and family, we supply Pakistani khussa, chappal, sandals, loafers and comfort slippers in bulk quantities. Tell us what you want to sell and we will quote per-piece rates.',
    body="""
    <h2>Who we supply</h2>
    <p>Small retail shops, online resellers, khussa stalls, gift shops and start-up footwear businesses across Pakistan. You order in bulk from our existing catalog  -  the same designs shown on our product pages  -  and sell under your own name.</p>
    <h2>How wholesale ordering works</h2>
    <ul>
      <li>Browse the categories below or tell us the designs, colors and sizes you need.</li>
      <li>Send your list through the <a href="index#contact">inquiry form</a> or email <a href="mailto:info@mashrafshoes.store">info@mashrafshoes.store</a> with your quantity.</li>
      <li>We reply with the per-piece wholesale price. The minimum quantity depends on the design, so ask for the current price list.</li>
      <li>Once you confirm, we arrange dispatch with Cash on Delivery collection or advance payment as agreed.</li>
    </ul>
    <h2>Become our agent or reseller</h2>
    <p><b>Reseller:</b> you buy at wholesale rates and sell to your own customers at your chosen price  -  the margin is yours.</p>
    <p><b>Agent / commission partner:</b> you refer buyers (in person or online) and earn a per-order commission on sales you bring us. Contact us with where you are based and how you plan to sell, and we will share the agent terms.</p>
    <h2>What you can order in bulk</h2>
    {tiles}
    <p>We serve buyers in Karachi, Lahore, Islamabad, Rawalpindi, Taxila, Peshawar, Faisalabad, Multan and across Pakistan.</p>""".format(tiles=tile_grid([
        ('product-green-golden-embroidered-ladies-khussa', 'khussa-price-in-pakistan', 'Khussa (ladies &amp; kids)'),
        ('product-peshawari-chappal', 'mens-chappal-and-sandals-online', "Men's chappal &amp; sandals"),
        ('product-premium-loafers', 'mens-loafers-online-pakistan', "Men's loafers"),
        ('product-medicated-comfort-slippers', 'comfortable-slippers-pakistan', 'Comfort &amp; medicated slippers'),
    ])),
    faqs=[
        ('Is there a minimum order for wholesale?', 'The minimum quantity depends on the design and size spread. Send us your requirement through the inquiry form or email and we will confirm the MOQ for that specific design.'),
        ('Can I become an agent if I only sell online?', 'Yes. Online resellers and agents are welcome  -  you can take orders from social media or a small store and we dispatch to your customers directly or to you.'),
        ('Do you provide wholesale rates on khussa and chappal?', 'We quote per-piece rates based on design and quantity. Ask for the current wholesale price list and we will send the rates for the items you want to stock.'),
        ('How do I pay for a bulk order?', 'Large orders can be dispatched through a courier with Cash on Delivery for payment, or with advance bank/JazzCash/Easypaisa transfer as agreed for bigger quantities.'),
    ]))

specs.append(dict(
    slug='khussa-price-in-pakistan', crumb='Khussa Prices in Pakistan',
    title='Khussa Price in Pakistan 2026 (Online, COD) | M Ashraf Shoes',
    desc='Khussa price in Pakistan  -  embroidered ladies khussa, stone & bead khussa, jali khussa and kids khussa from Rs. 799. Order online with Cash on Delivery.',
    h1='Khussa Price in Pakistan',
    lede='Handcrafted Pakistani khussa prices from our current collection. Ladies and kids khussa, embroidered, jali and stone & bead designs  -  order online with Cash on Delivery anywhere in Pakistan.',
    body='<div class="grid">' + cards_for(ALL_KHUSSA) + '</div>'
         '<p>Prices above are current online prices in Pakistani rupees. Each product page shows the available colors and the exact size range for that pair. Sizes for kids khussa run smaller than adult sizes  -  see the <a href="shoe-size-guide-pakistan">shoe size guide</a> before ordering.</p>',
    faqs=[
        ('What is the price of khussa in Pakistan?', 'Our khussa collection starts at Rs. 799 for kids and Rs. 1,099 for ladies, depending on the design and embroidery. See the cards above for each design\u2019s exact price.'),
        ('Are khussa prices the same all over Pakistan?', 'Yes  -  our online prices are the same nationwide. Delivery is via courier with Cash on Delivery, and the delivery charge depends on your city.'),
        ('Do you sell kids khussa online?', 'Yes, we sell colorful and green embroidered kids khussa for girls from around Rs. 799. Every kids product page lists its exact size range.'),
        ('What is the difference between jutti and khussa?', 'In Pakistan the words are often used for the same pointed traditional shoe. See our <a href="khussa-vs-chappal-vs-jutti">khussa vs chappal vs jutti</a> guide for the simple difference.'),
    ]))

specs.append(dict(
    slug='ladies-khussa-online-pakistan', crumb='Ladies Khussa Online',
    title="Ladies Khussa Online in Pakistan  -  Buy Women's Khussa COD",
    desc="Buy ladies khussa online in Pakistan  -  embroidered, stone & bead and jali wala khussa for women with Cash on Delivery and size exchange.",
    h1="Women's Khussa Online in Pakistan",
    lede='Traditional embroidered khussa for women  -  jali wala, green & golden and stone & bead designs, handmade in the Pakistani style. Order online with Cash on Delivery.',
    body='<div class="grid">' + cards_for(KHUSSA_LADIES) + '</div>'
         '<p>Ladies khussa is a popular choice for Eid, weddings, mehndi and daily wear with shalwar kameez. Each design above opens its product page where you can pick the color and your size.</p>',
    faqs=[
        ('Where can I buy ladies khussa online in Pakistan?', 'You can buy embroidered ladies khussa directly on this page with Cash on Delivery to any city in Pakistan. Choose a design above and press Add to Cart.'),
        ('What sizes do women\u2019s khussa come in?', 'Ladies khussa is available in adult sizes 3 to 10 depending on the design. Open a product and check the size list under the color you want.'),
        ('Can I order khussa for a wedding or mehndi?', 'Yes. Our green & golden and stone & bead ladies khussa are popular for weddings and mehndi. For bridal options see our <a href="bridal-and-wedding-shoes-online">bridal shoes</a> page.'),
    ]))

specs.append(dict(
    slug='kids-khussa-online-pakistan', crumb='Kids Khussa Online',
    title='Kids Khussa for Girls Online in Pakistan  -  Buy Online COD',
    desc='Colorful embroidered kids khussa for girls online in Pakistan. Kids & teens khussa and chappal with Cash on Delivery  -  prices from Rs. 700.',
    h1='Kids Khussa & Kids Shoes Online in Pakistan',
    lede='Colorful embroidered khussa for girls plus kids cargo sandals and casual chappal  -  sized for children and teens. Order online with Cash on Delivery.',
    body='<div class="grid">' + cards_for(KIDS_ALL) + '</div>'
         '<p>Children\u2019s feet grow fast, so measure before you order  -  our <a href="shoe-size-guide-pakistan">size guide</a> explains how. Kids khussa sizes run from about size 1 upwards depending on the pair.</p>',
    faqs=[
        ('Where can I buy kids khussa online in Pakistan?', 'Kids khussa for girls is available on this page with Cash on Delivery across Pakistan. Choose a design and its size and order directly.'),
        ('Do kids khussa run small?', 'Kids sizes are smaller than adult sizes, so always measure your child\u2019s foot and compare with the size list on the product page. See our size guide for the conversion table.'),
        ('Can I exchange kids shoes if the size is wrong?', 'If you receive the correct item but want another size, a size exchange can be arranged as described in our <a href="return-policy">return and exchange policy</a>.'),
    ]))

specs.append(dict(
    slug='mens-chappal-and-sandals-online', crumb="Men's Chappal & Sandals",
    title="Men's Chappal & Sandals Online in Pakistan  -  Buy COD",
    desc="Men's chappal and sandals online in Pakistan  -  Peshawari chappal, leather casual chappal, cargo and strap sandals from Rs. 1,199 with Cash on Delivery.",
    h1="Men's Chappal & Sandals Online in Pakistan",
    lede='Peshawari chappal, brown casual chappal, criss-cross, cargo and strap sandals for men  -  comfortable everyday footwear with Cash on Delivery delivery.',
    body='<div class="grid">' + cards_for(MEN_CHAPPAL) + '</div>'
         '<p>Men\u2019s chappal and sandals are measured in Pakistani/UK sizes. Use the <a href="shoe-size-guide-pakistan">size guide</a> if you are ordering for someone else.</p>',
    faqs=[
        ('What is the price of Peshawari chappal in Pakistan?', 'Our traditional Peshawari chappal is Rs. 2,199. Simpler casual chappal and sandals start from Rs. 1,199. See the cards above.'),
        ('Where can I buy men\u2019s sandals online with COD?', 'Men\u2019s chappal and sandals on this page can be ordered online with Cash on Delivery to all major cities of Pakistan.'),
        ('Are these chappals leather?', 'Our Peshawari and casual chappal designs are leather-style footwear; each product page lists the exact material. Open the product you like to check its material description.'),
    ]))

specs.append(dict(
    slug='mens-loafers-online-pakistan', crumb="Men's Loafers Online",
    title="Men's Loafers Online in Pakistan  -  Buy Slip-on Loafers COD",
    desc="Men's loafers online in Pakistan  -  premium, horsebit buckle and tassel loafers at Rs. 2,499. Slip-on formal shoes with Cash on Delivery nationwide.",
    h1="Men's Loafers Online in Pakistan",
    lede='Slip-on loafers for men  -  premium, horsebit buckle and black tassel styles. Smart enough for office and functions, comfortable for daily wear.',
    body='<div class="grid">' + cards_for(LOAFERS) + '</div>'
         '<p>Loafers are sized in Pakistani/UK sizing  -  compare with your existing shoes using our <a href="shoe-size-guide-pakistan">shoe size guide</a> if needed.</p>',
    faqs=[
        ('What is the price of men\u2019s loafers in Pakistan?', 'Our men\u2019s loafers are Rs. 2,499 each across the premium, horsebit buckle and black tassel designs.'),
        ('Are loafers good for office wear?', 'These slip-on loafers suit office, formal and smart-casual wear. Each product page lists the material and color options.'),
        ('Can I order loafers online with cash on delivery?', 'Yes  -  all loafers on this page can be ordered online with Cash on Delivery anywhere in Pakistan.'),
    ]))

specs.append(dict(
    slug='comfortable-slippers-pakistan', crumb='Comfort Slippers Pakistan',
    title='Comfort & Medicated Slippers Online in Pakistan  -  Buy COD',
    desc="Buy comfortable slippers in Pakistan  -  medicated comfort slippers for men, ladies comfort slippers and faux-fur slides from Rs. 1,099 with COD.",
    h1='Comfort Slippers & Slides Online in Pakistan',
    lede='Soft, cushioned slippers for daily home and outdoor wear  -  medicated comfort slippers for men, ladies comfort slippers and faux-fur slides with gold emblem.',
    body='<div class="grid">' + cards_for(SLIPPERS) + '</div>'
         '<p>Our comfort-slipper styles are inspired by well-known Pakistani comfort brands, but these are our own sourced pairs sold under M Ashraf Shoes. Check the product page for the sole type before ordering.</p>',
    faqs=[
        ('What are medicated comfort slippers?', 'Medicated comfort slippers have a soft, cushioned insole designed to reduce foot pressure during daily use. We sell them for men online with Cash on Delivery.'),
        ('What is the price of comfort slippers in Pakistan?', 'Our men\u2019s medicated slippers are Rs. 1,499, ladies comfort slippers Rs. 1,599 and faux-fur slides Rs. 1,099. See the cards above.'),
        ('Are these original Stylo or Servis slippers?', 'No  -  these are our own sourced comfort slippers inspired by popular Pakistani comfort designs. We do not sell original Stylo or Servis branded products.'),
    ]))

specs.append(dict(
    slug='bridal-and-wedding-shoes-online', crumb='Bridal & Wedding Shoes',
    title='Bridal Shoes & Wedding Khussa Online in Pakistan | COD',
    desc='Bridal sandals and wedding khussa online in Pakistan  -  stone embellished bridal sandals and embroidered ladies khussa with Cash on Delivery.',
    h1='Bridal & Wedding Shoes Online in Pakistan',
    lede='Stone-embellished bridal sandals and embroidered khussa for the bride, the bridal party and Eid. Beautiful hand-finished designs with Cash on Delivery.',
    body='<div class="grid">' + cards_for(BRIDAL) + '</div>'
         '<p>Brides usually order matching khussa for sisters and friends too. If you need several pairs in the same design, mention the quantity in your <a href="index#contact">inquiry</a> and we will confirm availability.</p>',
    faqs=[
        ('Where can I buy bridal shoes online in Pakistan?', 'Bridal sandals and wedding khussa can be ordered online from this page with Cash on Delivery anywhere in Pakistan.'),
        ('Do you have khussa for bridal party members?', 'Yes  -  our embroidered ladies khussa designs are often ordered for bridesmaids and family. Send the quantity you need through the inquiry form.'),
        ('What color bridal sandals do you have?', 'Our red & golden stone bridal sandal is the classic wedding choice. Embroidered khussa also comes in green & golden and stone & bead finishes.'),
    ]))

specs.append(dict(
    slug='shoe-size-guide-pakistan', crumb='Shoe Size Guide Pakistan',
    title='Shoe Size Chart Pakistan: UK & US Sizes | M Ashraf Shoes',
    desc='Pakistan shoe size chart with UK, US and Pakistan sizes for men, women and kids. Learn how to measure your foot at home before you order.',
    h1='Shoe Size Guide  -  Pakistan, UK & US Sizes',
    lede='Most shoes in Pakistan are sold in UK/Pakistani sizing. Use this guide to find your size and measure your foot correctly so your online order fits the first time.',
    body="""
    <h2>How to measure your foot at home</h2>
    <ul>
      <li>Stand on a sheet of paper with your heel against a wall. Mark the longest point of your foot.</li>
      <li>Measure the distance from the wall to the mark in centimeters.</li>
      <li>Do both feet  -  order for the longer one.</li>
      <li>Compare with the table below. If you are between two sizes, choose the larger size.</li>
    </ul>
    <table class="tbl">
      <tr><th>Foot length (cm)</th><th>Pakistan / UK size</th><th>Approx US (men)</th><th>Approx US (women)</th></tr>
      <tr><td>22.0</td><td>3</td><td>4</td><td>5.5</td></tr>
      <tr><td>23.0</td><td>4</td><td>5</td><td>6.5</td></tr>
      <tr><td>24.0</td><td>5</td><td>6</td><td>7.5</td></tr>
      <tr><td>25.0</td><td>6</td><td>7</td><td>8.5</td></tr>
      <tr><td>26.0</td><td>7</td><td>8</td><td>9.5</td></tr>
      <tr><td>27.0</td><td>8</td><td>9</td><td>10.5</td></tr>
      <tr><td>28.0</td><td>9</td><td>10</td><td>11.5</td></tr>
      <tr><td>29.0</td><td>10</td><td>11</td><td>12.5</td></tr>
      <tr><td>30.0</td><td>11</td><td>12</td><td>-</td></tr>
    </table>
    <p>This is a general guide  -  sizes vary slightly between designs. Always check the size list shown for your chosen color on the product page.</p>
    """,
    faqs=[
        ('Is Pakistan shoe size the same as UK size?', 'Yes  -  shoe sizes sold in Pakistan normally follow UK sizing, so a Pakistani size 9 is a UK size 9.'),
        ('How do I know my shoe size in cm?', 'Measure from your heel to your longest toe in centimeters while standing, then match the length to the size table above.'),
        ('What if my order does not fit?', 'If you receive the correct item but the size is wrong, a size exchange can be arranged under our <a href="return-policy">return &amp; exchange policy</a>.'),
        ('Do kids khussa use the same sizes?', 'Kids shoes use smaller sizes  -  always measure the child\u2019s foot and check the size list on the kids product page before ordering.'),
    ]))

specs.append(dict(
    slug='khussa-vs-chappal-vs-jutti', crumb='Khussa vs Chappal vs Jutti',
    title='Khussa vs Chappal vs Jutti  -  What\u2019s the Difference? | Pakistan',
    desc='Khussa vs chappal vs jutti explained for Pakistani buyers: what each traditional shoe is, who wears it and when  -  plus where to buy them online.',
    h1='Khussa vs Chappal vs Jutti  -  What Is the Difference?',
    lede='The words khussa, chappal and jutti are used loosely in Pakistan. Here is the practical difference and what to buy for men, women and kids.',
    body="""
    <h2>What is a khussa?</h2>
    <p>A khussa is a traditional South Asian shoe with a pointed, curled-up toe, usually made of soft leather and covered with embroidery, beads or mirror work. In Pakistan it is worn by both men and women  -  men mostly with shalwar kameez, women for Eid, weddings and mehndi.</p>
    <h2>What is a jutti?</h2>
    <p>Jutti is the word used in Punjab and much of Pakistan for the same pointed traditional shoe. In everyday speech, khussa and jutti mean the same thing  -  the difference is mainly regional. On the internet both words are used for nearly identical shoes.</p>
    <h2>What is a chappal?</h2>
    <p>Chappal is the general Urdu word for an open or slip-on sandal. It is a wider family: leather Peshawari chappal, casual daily chappal, and even sliders are often called chappal. Chappal is not a khussa  -  it is open footwear without the pointed curled toe.</p>
    <h2>Which one should you buy?</h2>
    <ul>
      <li><b>Wedding, Eid or formal traditional look:</b> embroidered <a href="khussa-price-in-pakistan">khussa</a>.</li>
      <li><b>Men\u2019s everyday or formal chappal:</b> <a href="mens-chappal-and-sandals-online">Peshawari or leather chappal</a>.</li>
      <li><b>Girls and kids:</b> <a href="kids-khussa-online-pakistan">kids khussa</a>.</li>
      <li><b>Comfort at home:</b> <a href="comfortable-slippers-pakistan">slippers</a>.</li>
    </ul>
    """,
    faqs=[
        ('Is khussa and jutti the same thing?', 'In Pakistan, khussa and jutti are usually the same pointed embroidered shoe  -  jutti is simply the more common word in Punjab.'),
        ('What is the difference between khussa and chappal?', 'A khussa has a pointed curled toe and covers more of the foot, while a chappal is an open sandal or slip-on. Leather Peshawari chappal is open-toed, unlike khussa.'),
        ('Who wears khussa in Pakistan?', 'Both men and women. Women wear embroidered khussa for weddings and Eid, while men wear simpler khussa and Peshawari chappal with shalwar kameez.'),
        ('Where can I buy khussa and chappal online?', 'Order embroidered khussa and men\u2019s chappal from our online store with Cash on Delivery anywhere in Pakistan  -  see our khussa price and chappal pages.'),
    ]))

for spec in specs:
    write(spec['slug'], build(spec))
