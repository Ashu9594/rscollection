<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { brand, products, categories, lookbook, reels, policies } from './data.js'

gsap.registerPlugin(ScrollTrigger)

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const loading = ref(!reduced)
const count = ref(0)
const navHidden = ref(false)
const menuOpen = ref(false)
const active = ref('All')
const quick = ref(null)
const wordIdx = ref(0)
const words = ['Streetwear', 'Old Money', 'Daily Casuals']

const filtered = computed(() =>
  active.value === 'All' ? products : products.filter((p) => p.cat === active.value)
)
const waLink = (item) =>
  `${brand.whatsapp}?text=${encodeURIComponent(
    item ? `Hi RS Collection! I'm interested in the ${item.name}. Is it available in my size?` : 'Hi RS Collection! I want to know about the latest drops.'
  )}`

const storyText =
  'Seven years ago, this store was just a dream. Today it is a community: cool streetwear, rich old money style and easy casuals, blended into one sharp look. Bold modern edges, quiet confidence, and prices that respect your money.'
const storyWords = storyText.split(' ')

let lenis, ctx, wordTimer, cursorRaf
const cursor = ref(null)
const cursorLabel = ref('')

function scrollTo(id) {
  menuOpen.value = false
  const el = document.querySelector(id)
  if (!el) return
  lenis ? lenis.scrollTo(el, { offset: -20, duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' })
}

function openQuick(p) {
  quick.value = p
  lenis?.stop()
}
function closeQuick() {
  quick.value = null
  lenis?.start()
}

/* ---------- 3D tilt on product cards ---------- */
function tilt(e) {
  if (reduced) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  gsap.to(el, { rotateY: x * 10, rotateX: -y * 10, duration: 0.5, ease: 'power3.out' })
  gsap.to(el.querySelector('.card-img img'), { x: x * -18, y: y * -18, scale: 1.12, duration: 0.6, ease: 'power3.out' })
  el.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
  el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
}
function untilt(e) {
  const el = e.currentTarget
  gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' })
  gsap.to(el.querySelector('.card-img img'), { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' })
}

/* ---------- Magnetic buttons ---------- */
function magnet(e) {
  if (reduced) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' })
}
function unmagnet(e) {
  gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
}

/* ---------- Cursor ---------- */
function setupCursor() {
  if (reduced || window.matchMedia('(pointer: coarse)').matches) return
  const el = cursor.value
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY })
  const loop = () => {
    cx += (mx - cx) * 0.18
    cy += (my - cy) * 0.18
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
    cursorRaf = requestAnimationFrame(loop)
  }
  loop()
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-cursor]')
    const link = e.target.closest('a, button')
    el.classList.toggle('is-big', !!t)
    el.classList.toggle('is-link', !t && !!link)
    cursorLabel.value = t ? t.dataset.cursor : ''
  })
}

/* ---------- Preloader ---------- */
function runPreloader() {
  return new Promise((resolve) => {
    if (reduced) return resolve()
    const o = { v: 0 }
    const tl = gsap.timeline({ onComplete: resolve })
    tl.from('.pl-crown path, .pl-crown circle', { strokeDashoffset: 400, duration: 1.4, ease: 'power2.inOut', stagger: 0.05 })
      .to('.pl-crown path, .pl-crown circle', { fill: '#d4af6a', duration: 0.5 }, '-=0.3')
      .to(o, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => (count.value = Math.round(o.v)) }, 0)
      .from('.pl-word span', { yPercent: 110, stagger: 0.04, duration: 0.8, ease: 'power4.out' }, 0.4)
      .to('.pl-inner', { opacity: 0, y: -40, duration: 0.5, ease: 'power2.in' }, '+=0.15')
      .to('.preloader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.1')
  })
}

/* ---------- Scroll animations ---------- */
function setupAnimations() {
  ctx = gsap.context(() => {
    // Hero intro
    const hero = gsap.timeline({ defaults: { ease: 'expo.out' } })
    hero
      .from('.hero-title .ch', { yPercent: 120, rotate: 8, duration: 1.4, stagger: 0.035 })
      .from('.hero-img', { clipPath: 'inset(100% 0 0 0)', scale: 1.15, duration: 1.6, stagger: 0.12 }, 0.15)
      .from('.hero-fade', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.6)
      .from('.nav > *', { y: -60, opacity: 0, duration: 1, stagger: 0.08 }, 0.4)

    if (reduced) return

    // Hero parallax
    gsap.utils.toArray('.hero-img').forEach((el, i) => {
      gsap.to(el, { yPercent: [-18, -35, -10][i % 3], ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    })
    gsap.to('.hero-title', { yPercent: 40, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })

    // Marquee: scroll velocity skews it
    const mq = gsap.to('.marquee-track', { xPercent: -50, repeat: -1, duration: 28, ease: 'none' })
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity()
        gsap.to(mq, { timeScale: (self.direction) * Math.min(1 + Math.abs(v) / 300, 6), duration: 0.3, overwrite: true })
        gsap.to('.marquee', { skewX: gsap.utils.clamp(-12, 12, v / -150), duration: 0.4, overwrite: true })
      },
    })

    // Story: words light up as you scroll
    gsap.to('.story-word', {
      opacity: 1, color: '#f4ecdc', stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.story', start: 'top 70%', end: 'bottom 60%', scrub: true },
    })

    // Stat counters
    gsap.utils.toArray('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count)
      const o = { v: 0 }
      gsap.to(o, {
        v: end, duration: 2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('en-IN') + (el.dataset.suffix || '')),
      })
    })

    // Generic reveals
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
    })
    gsap.utils.toArray('.split-title').forEach((el) => {
      gsap.from(el.querySelectorAll('.ch'), {
        yPercent: 110, duration: 1.1, stagger: 0.025, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      })
    })
    gsap.utils.toArray('.clip-img').forEach((el) => {
      gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } })
    })

    // Lookbook: horizontal pinned scroll
    const track = document.querySelector('.look-track')
    if (track && innerWidth > 760) {
      const dist = () => track.scrollWidth - innerWidth + 80
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.lookbook', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
      })
      gsap.utils.toArray('.look-item img').forEach((img) => {
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.lookbook', start: 'top top', end: () => '+=' + dist(), scrub: true } })
      })
    }

    // Big footer crown draws in
    gsap.from('.foot-crown path, .foot-crown circle', {
      strokeDashoffset: 400, duration: 2, ease: 'power2.inOut',
      scrollTrigger: { trigger: '.visit', start: 'top 70%' },
    })
  })
}

function animateGrid() {
  if (reduced) return
  gsap.fromTo('.card', { y: 80, opacity: 0, rotateX: -15 }, { y: 0, opacity: 1, rotateX: 0, duration: 1, stagger: 0.06, ease: 'expo.out', overwrite: true })
  ScrollTrigger.refresh()
}
watch(active, () => nextTick(animateGrid))

watch(quick, async (q) => {
  if (!q || reduced) return
  await nextTick()
  gsap.fromTo('.qv-panel', { y: 60, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' })
  gsap.fromTo('.qv-img', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'expo.inOut' })
})

onMounted(async () => {
  window.scrollTo(0, 0)
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
    lenis.stop()
  }
  let lastY = 0
  addEventListener('scroll', () => {
    const y = scrollY
    navHidden.value = y > lastY && y > 200
    lastY = y
  }, { passive: true })
  addEventListener('keydown', (e) => e.key === 'Escape' && quick.value && closeQuick())

  wordTimer = setInterval(() => (wordIdx.value = (wordIdx.value + 1) % words.length), 2200)
  setupCursor()

  await runPreloader()
  loading.value = false
  lenis?.start()
  await nextTick()
  setupAnimations()
  // Wait for images, then let ScrollTrigger measure everything again
  window.addEventListener('load', () => ScrollTrigger.refresh())
})

onBeforeUnmount(() => {
  ctx?.revert()
  lenis?.destroy()
  clearInterval(wordTimer)
  cancelAnimationFrame(cursorRaf)
})

const base = import.meta.env.BASE_URL
const split = (s) => s.split('').map((c) => (c === ' ' ? ' ' : c))
</script>

<template>
  <!-- Cursor -->
  <div ref="cursor" class="cursor" aria-hidden="true"><span>{{ cursorLabel }}</span></div>
  <div class="grain" aria-hidden="true"></div>

  <!-- Preloader -->
  <div v-if="loading" class="preloader">
    <div class="pl-inner">
      <svg class="pl-crown" viewBox="0 0 120 90" aria-hidden="true">
        <path d="M14 78 L8 30 L34 52 L60 12 L86 52 L112 30 L106 78 Z" />
        <circle cx="8" cy="26" r="4" /><circle cx="60" cy="8" r="4" /><circle cx="112" cy="26" r="4" />
      </svg>
      <div class="pl-word"><span v-for="(c, i) in split('RS COLLECTION')" :key="i">{{ c }}</span></div>
      <div class="pl-count">{{ String(count).padStart(3, '0') }}</div>
    </div>
  </div>

  <!-- Nav -->
  <header class="nav" :class="{ hidden: navHidden && !menuOpen }">
    <a href="#top" class="logo" @click.prevent="scrollTo('#top')" aria-label="RS Collection home">
      <svg viewBox="0 0 120 90" class="logo-crown" aria-hidden="true">
        <path d="M14 78 L8 30 L34 52 L60 12 L86 52 L112 30 L106 78 Z" />
        <circle cx="8" cy="26" r="4" /><circle cx="60" cy="8" r="4" /><circle cx="112" cy="26" r="4" />
      </svg>
      <span>RS<em>Collection</em></span>
    </a>
    <nav :class="{ open: menuOpen }">
      <a href="#shop" @click.prevent="scrollTo('#shop')">Shop</a>
      <a href="#story" @click.prevent="scrollTo('#story')">Story</a>
      <a href="#lookbook" @click.prevent="scrollTo('#lookbook')">Lookbook</a>
      <a href="#reels" @click.prevent="scrollTo('#reels')">Reels</a>
      <a href="#visit" @click.prevent="scrollTo('#visit')">Visit</a>
    </nav>
    <a class="btn btn-gold nav-cta" :href="waLink()" target="_blank" rel="noopener" @mousemove="magnet" @mouseleave="unmagnet">Order on WhatsApp</a>
    <button class="burger" :class="{ open: menuOpen }" @click="menuOpen = !menuOpen" aria-label="Menu"><i></i><i></i></button>
  </header>

  <main id="top">
    <!-- HERO -->
    <section class="hero">
      <div class="hero-meta hero-fade">
        <span>Mumbai, India</span>
        <span class="dot"></span>
        <span>{{ brand.hours }}</span>
      </div>

      <h1 class="hero-title" aria-label="RS Collection">
        <span class="line"><span v-for="(c, i) in split('RS')" :key="'a' + i" class="ch">{{ c }}</span></span>
        <span class="line outline"><span v-for="(c, i) in split('COLLECTION')" :key="'b' + i" class="ch">{{ c }}</span></span>
      </h1>

      <div class="hero-imgs">
        <figure class="hero-img h1"><img :src="base + 'img/DbSzuJutPQx.jpg'" alt="Inside the RS Collection store" /></figure>
        <figure class="hero-img h2"><img :src="base + 'img/Dd0vfnMjSGp.jpg'" alt="Matching streetwear tees" /></figure>
        <figure class="hero-img h3"><img :src="base + 'img/Dgmcf2vtRRZ.jpg'" alt="Zip through hoodie" /></figure>
      </div>

      <div class="hero-bottom">
        <p class="hero-tag hero-fade">
          <em>“{{ brand.tagline }}.”</em>
          <span class="rotator">
            <Transition name="word" mode="out-in"><b :key="wordIdx">{{ words[wordIdx] }}</b></Transition>
          </span>
        </p>
        <div class="hero-ctas hero-fade">
          <button class="btn btn-gold" data-cursor="Shop" @click="scrollTo('#shop')" @mousemove="magnet" @mouseleave="unmagnet">Shop the drop</button>
          <a class="btn btn-ghost" :href="brand.instagram" target="_blank" rel="noopener" @mousemove="magnet" @mouseleave="unmagnet">@{{ brand.handle }}</a>
        </div>
        <div class="scroll-cue hero-fade"><span></span>Scroll</div>
      </div>
    </section>

    <!-- MARQUEE -->
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        <template v-for="n in 4" :key="n">
          <span>Streetwear</span><i>✦</i><span class="o">Old Money</span><i>✦</i><span>Daily Casuals</span><i>✦</i><span class="o">Value for money</span><i>✦</i>
        </template>
      </div>
    </div>

    <!-- STORY -->
    <section id="story" class="story">
      <div class="eyebrow reveal">01 — The Story</div>
      <p class="story-text">
        <span v-for="(w, i) in storyWords" :key="i" class="story-word">{{ w }} </span>
      </p>
      <div class="story-grid">
        <figure class="clip-img story-img"><img :src="base + 'img/Dfr9LPoRi5p.jpg'" alt="A packed RS Collection store during the Diwali drop" /></figure>
        <div class="stats">
          <div class="stat reveal"><b data-count="7" data-suffix=" yrs">0</b><span>of dressing Mumbai</span></div>
          <div class="stat reveal"><b data-count="17000" data-suffix="+">0</b><span>followers on Instagram</span></div>
          <div class="stat reveal"><b data-count="1575">0</b><span>drops & looks posted</span></div>
          <div class="stat reveal"><b>11–11</b><span>open every single day</span></div>
          <p class="founder reveal">
            Founded & run by <a :href="`https://instagram.com/${brand.founderHandle}`" target="_blank" rel="noopener">{{ brand.founder }}</a>
          </p>
        </div>
      </div>
    </section>

    <!-- SHOP -->
    <section id="shop" class="shop">
      <div class="section-head">
        <div class="eyebrow reveal">02 — The Collection</div>
        <h2 class="split-title"><span v-for="(c, i) in split('NEW IN STORE')" :key="i" class="ch">{{ c }}</span></h2>
        <p class="reveal sub">Fresh drops straight from the shelves. Tap any piece to see sizes and order it on WhatsApp.</p>
      </div>

      <div class="filters reveal" role="tablist">
        <button v-for="c in categories" :key="c" :class="{ on: active === c }" @click="active = c" role="tab" :aria-selected="active === c">
          {{ c }}<sup>{{ c === 'All' ? products.length : products.filter((p) => p.cat === c).length }}</sup>
        </button>
      </div>

      <TransitionGroup tag="div" class="grid" name="grid">
        <article v-for="(p, i) in filtered" :key="p.code" class="card" data-cursor="View" @mousemove="tilt" @mouseleave="untilt" @click="openQuick(p)">
          <div class="card-img">
            <img :src="p.img" :alt="p.name" loading="lazy" />
            <span v-if="p.tag" class="badge">{{ p.tag }}</span>
            <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="glare"></div>
          </div>
          <div class="card-info">
            <h3>{{ p.name }}</h3>
            <div class="row">
              <span class="sizes">{{ p.sizes }}</span>
              <span class="price">{{ p.price || 'DM for price' }}</span>
            </div>
          </div>
        </article>
      </TransitionGroup>
    </section>

    <!-- OFFER BAND -->
    <section class="offer">
      <div class="offer-inner reveal">
        <div class="offer-k">Sale season energy</div>
        <h3>Buy 2 sweatpants for <span>₹1200</span>.<br />Shackets from <span>₹800</span>.</h3>
        <a class="btn btn-dark" :href="waLink()" target="_blank" rel="noopener" @mousemove="magnet" @mouseleave="unmagnet">Ask for today’s offers →</a>
      </div>
    </section>

    <!-- LOOKBOOK -->
    <section id="lookbook" class="lookbook">
      <div class="look-track">
        <div class="look-intro">
          <div class="eyebrow">03 — Lookbook</div>
          <h2>Worn<br /><em>by Mumbai.</em></h2>
          <p>Real fits from the RS family. Drag your scroll and keep going →</p>
        </div>
        <a v-for="(l, i) in lookbook" :key="l.code" :href="l.link" target="_blank" rel="noopener" class="look-item" :class="'v' + (i % 3)" data-cursor="Open">
          <img :src="l.img" alt="RS Collection lookbook" loading="lazy" />
          <span>{{ String(i + 1).padStart(2, '0') }}</span>
        </a>
        <div class="look-end">
          <a :href="brand.instagram" target="_blank" rel="noopener">See all {{ brand.posts }} posts ↗</a>
        </div>
      </div>
    </section>

    <!-- REELS -->
    <section id="reels" class="reels">
      <div class="section-head">
        <div class="eyebrow reveal">04 — Reels</div>
        <h2 class="split-title"><span v-for="(c, i) in split('WATCH THE DROPS')" :key="i" class="ch">{{ c }}</span></h2>
      </div>
      <div class="reel-row">
        <a v-for="r in reels" :key="r.code" :href="r.link" target="_blank" rel="noopener" class="reel reveal" data-cursor="Play">
          <img :src="r.img" :alt="r.title" loading="lazy" />
          <span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          <span class="reel-title">{{ r.title }}</span>
        </a>
      </div>
    </section>

    <!-- POLICIES -->
    <section class="policies">
      <div v-for="p in policies" :key="p.k" class="policy reveal">
        <span>{{ p.k }}</span>
        <b>{{ p.v }}</b>
      </div>
    </section>

    <!-- VISIT -->
    <section id="visit" class="visit">
      <svg class="foot-crown" viewBox="0 0 120 90" aria-hidden="true">
        <path d="M14 78 L8 30 L34 52 L60 12 L86 52 L112 30 L106 78 Z" />
        <circle cx="8" cy="26" r="4" /><circle cx="60" cy="8" r="4" /><circle cx="112" cy="26" r="4" />
      </svg>
      <div class="eyebrow reveal">05 — Come through</div>
      <h2 class="split-title big"><span v-for="(c, i) in split('VISIT THE STORE')" :key="i" class="ch">{{ c }}</span></h2>
      <div class="visit-grid">
        <div class="vcard reveal"><span>Hours</span><b>11am – 11pm</b><small>Every day of the week</small></div>
        <div class="vcard reveal"><span>Call or WhatsApp</span><b><a :href="`tel:+91${brand.phone}`">+91 {{ brand.phone.slice(0, 5) }} {{ brand.phone.slice(5) }}</a></b><small>Orders delivered all over India</small></div>
        <div class="vcard reveal"><span>Find us</span><b><a :href="brand.map" target="_blank" rel="noopener">Open in Maps ↗</a></b><small>RS Collection, Mumbai</small></div>
      </div>
      <div class="visit-ctas reveal">
        <a class="btn btn-gold lg" :href="waLink()" target="_blank" rel="noopener" @mousemove="magnet" @mouseleave="unmagnet">Chat on WhatsApp</a>
        <a class="btn btn-ghost lg" :href="brand.instagram" target="_blank" rel="noopener" @mousemove="magnet" @mouseleave="unmagnet">Follow on Instagram</a>
      </div>
    </section>

    <footer class="footer">
      <div class="foot-big" aria-hidden="true">RS COLLECTION</div>
      <div class="foot-row">
        <span>© {{ new Date().getFullYear() }} RS Collection · Mumbai</span>
        <span>Founder & owner: {{ brand.founder }}</span>
        <a href="#top" @click.prevent="scrollTo('#top')">Back to top ↑</a>
      </div>
    </footer>
  </main>

  <!-- Quick view -->
  <Transition name="fade">
    <div v-if="quick" class="qv" @click.self="closeQuick" role="dialog" aria-modal="true" :aria-label="quick.name">
      <div class="qv-panel">
        <button class="qv-close" @click="closeQuick" aria-label="Close">✕</button>
        <figure class="qv-img"><img :src="quick.img" :alt="quick.name" /></figure>
        <div class="qv-body">
          <div class="eyebrow">{{ quick.cat }}</div>
          <h3>{{ quick.name }}</h3>
          <div class="qv-price">{{ quick.price || 'Price on request' }} <small v-if="quick.offer">· {{ quick.offer }}</small></div>
          <div class="qv-sizes"><span>Sizes</span>{{ quick.sizes }}</div>
          <ul class="qv-pol">
            <li v-for="p in policies" :key="p.k"><b>{{ p.k }}</b> {{ p.v }}</li>
          </ul>
          <a class="btn btn-gold full" :href="waLink(quick)" target="_blank" rel="noopener">Order on WhatsApp</a>
          <a class="btn btn-ghost full" :href="quick.link" target="_blank" rel="noopener">Watch the reel ↗</a>
        </div>
      </div>
    </div>
  </Transition>
</template>
