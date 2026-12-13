setcpm(175/4)
samples('github:tidalcycles/dirt-samples')
samples('github:Dityath/strudel-samples/main/dongker')

// groups
const breaks = slider(1, 0, 1, 1)
const chaos = slider(1, 0, 1, 1)
const sub = slider(1, 0, 1, 1)
const song = slider(1, 0, 1, 1)
const chop = slider(1, 0, 1, 1)
const intro = slider(1, 0, 1, 1)
const introBg = slider(1, 0, 1, 1)
const bar = slider(23, 0, 96, 1)
const vokal = slider(1, 0, 1, 1)
const vokFilter = slider(6000, 500, 8000)
const vokChop = slider(1, 0, 1, 1)
const vokChopBar = slider(17, 4, 93, 1)
const riser = slider(1, 0, 1, 1)
const peakChop = slider(1, 0, 1, 1)

// mix
const mixDrum = 0.73
const mixMusik = 0.765
const mixVokal = 0.7725
const mixSub = 0.7785
const mixChop = 0.717
const mixChaos = 0.882

// arrangement
const introBars = 4
const jedaBars = 8
const vokStart = introBars + jedaBars
const vokLen = 16
const drop = signal(t => Number(t) >= introBars && Number(t) < outroStart ? 1 : 0)
const introSec = signal(t => Number(t) < introBars ? 1 : 0)
const vokSec = signal(t => Number(t) >= vokStart && Number(t) < vokStart + vokLen ? 1 : 0)
const chopStart = vokStart + vokLen
const chopLen = 8
const chopSec = signal(t => Number(t) >= chopStart && Number(t) < chopStart + chopLen ? 1 : 0)
const buildStart = chopStart + chopLen
const buildLen = 16
const buildSec = signal(t => Number(t) >= buildStart && Number(t) < buildStart + buildLen ? 1 : 0)
const buildP = signal(t => Math.min(Math.max((Number(t) - buildStart) / buildLen, 0), 1))
const peakStart = buildStart + buildLen
const peakLen = 16
const peakSec = signal(t => Number(t) >= peakStart && Number(t) < peakStart + peakLen ? 1 : 0)
const main = signal(t => {
  const c = Number(t)
  const inVok = c >= vokStart && c < vokStart + vokLen
  const inBuild = c >= buildStart && c < buildStart + buildLen
  return inVok || inBuild ? 0 : 1
})
const notPeak = peakSec.fmap(x => 1 - x)
const beat = buildSec.fmap(x => 1 - x)
const outroStart = peakStart + peakLen
const outroLen = 4
const outroSec = signal(t => Number(t) >= outroStart && Number(t) < outroStart + outroLen ? 1 : 0)
const outroBar1 = signal(t => Number(t) >= outroStart && Number(t) < outroStart + 1 ? 1 : 0)
const outroP = signal(t => Math.min(Math.max((Number(t) - outroStart) / outroLen, 0), 1))

// intro gitar
$: s("dongkerintro/4").fit()
  .gain(.9).postgain(intro.mul(introSec))
  .color("gold")._scope()

// gitar bg
$: s("dongkerintro/4").fit().hpf(250)
  .pan(.4).gain(.5).postgain(introBg.mul(drop).mul(main).mul(mixMusik))
  .color("khaki")._scope()

// gitar vokal
$: s("instverse/16").fit().chop(32).late(vokStart).hpf(250)
  .gain(.5).postgain(introBg.mul(vokSec).mul(mixMusik))
  .color("khaki")._scope()

// amen
$: n("<[0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 [22 22] [22 22] 24 25 [26 26 26 26] [30 30 30 30] 28 29 [30 30] [31 31 31 31]]>")
  .s("amencutup").cut(1)
  .hpf(40).gain(.85).postgain(breaks.mul(drop).mul(beat).mul(mixDrum))
  .color("orange")._punchcard()

// chaos
$: n(irand(32).segment(16)).s("amencutup").cut(2)
  .sometimesBy(.3, x => x.ply(2))
  .sometimesBy(.15, x => x.speed(-1))
  .degradeBy(.35)
  .hpf(200).lpf(5500).pan(rand.range(.3, .7))
  .gain(.5).postgain(chaos.mul(drop).mul(beat).mul(peakSec.fmap(x => 1 - .5 * x)).mul(mixDrum).mul(mixChaos))
  .color("red")._punchcard()

// sub
$: note("<d2 d2 d2 [d2 c2]>")
  .s("sine").attack(.01).decay(.6).sustain(.4).release(.2)
  .gain(.7).postgain(sub.mul(drop).mul(main).mul(notPeak).mul(mixSub))
  .color("yellow")._scope()

// sub vokal
$: note("<[f2 eb2] eb2 f2 [bb2 a2] [g2 d2] eb2 f2 [bb2 a2] d2 eb2 f2 [bb2 a2] [g2 d2] eb2 f2 [bb2 a2]>").late(vokStart)
  .s("sine").attack(.01).decay(.6).sustain(.4).release(.2)
  .gain(.7).postgain(sub.mul(vokSec).mul(mixSub))
  .color("yellow")._scope()

// lagu
$: s("dongker").n(bar).splice(8, "0 1 2 3 4 5 6 7").cut(3)
  .hpf(150).gain(.7).postgain(song.mul(drop).mul(main).mul(mixMusik))
  .color("white")._scope()

// chop
$: s("dongker").n(bar)
  .splice(16, "<[0 0 2 3 0 0 6 7 8 8 [10 10] [10 10] 12 13 14 15] [0 ~ 0 ~ 4 4 4 4 8 9 8 9 [12 12 12 12] [12 12 12 12] ~ ~]>").cut(4)
  .hpf(150).pan(.6).gain(.7).postgain(chop.mul(drop).mul(main).mul(mixMusik))
  .color("violet")._punchcard()

// vokal
$: s("vokalverse/16").fit().chop(32).late(vokStart)
  .hpf(200).lpf(vokFilter)
  .room(.4).size(.7)
  .delay(.2).delaytime(.257).delayfeedback(.3)
  .gain(.85).postgain(vokal.mul(vokSec).mul(mixVokal))
  .color("pink")._scope()

// vokal chop
$: s("vokal").n(vokChopBar)
  .splice(16, "<[0 ~ 0 ~ 2 3 ~ ~ 8 ~ 8 8 ~ ~ 12 ~] [0 0 0 0 ~ ~ 4 ~ 8 9 [8 8] [8 8] ~ ~ ~ ~] [0 ~ 2 ~ 4 ~ 6 ~ 8 ~ 10 ~ [12 12 12 12] [12 12 12 12] [14 14 14 14] [14 14 14 14]] [0 ~ ~ 0 ~ ~ 0 ~ 8 9 10 11 ~ ~ ~ ~]>").cut(6)
  .sometimesBy(.2, x => x.ply(2))
  .hpf(250).lpf(vokFilter)
  .room(.3).size(.5)
  .pan("<[.25 .75]*8 [.2 .4 .6 .8]*4 [.75 .25]*8 [.8 .6 .4 .2]*4>")
  .gain(.8).postgain(vokChop.mul(chopSec.add(peakSec)).mul(mixChop))
  .color("hotpink")._punchcard()

// gitar reff
$: s("instreff2/16").fit().chop(32).late(buildStart)
  .hpf(buildP.fmap(p => 150 > p * p * 1500))
  .gain(.55).postgain(introBg.mul(buildSec).mul(mixMusik))
  .color("khaki")._scope()

// vokal reff
$: s("vokalreff2/16").fit().chop(32).late(buildStart)
  .hpf(200).lpf(vokFilter)
  .room(.4).size(.7)
  .delay(.2).delaytime(.257).delayfeedback(.3)
  .gain(.65).postgain(vokal.mul(buildSec).mul(mixVokal))
  .color("pink")._scope()

// amen build
$: n("<[0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31] [0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15] [16 17 18 19 20 21 22 23 4 4 4 4 12 12 12 12] [4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~] [4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~ 4 ~] 4*16 4*32>").late(buildStart)
  .s("amencutup").cut(10)
  .hpf(buildP.fmap(p => 20 + p * p * 900))
  .gain(.9).postgain(breaks.mul(buildSec).mul(mixDrum))
  .color("orange")._punchcard()

// sub reff
$: note("<[c2 d2] eb2 f2 bb2 [g2 d2] eb2 f2 [bb2 a2] [g2 d2] eb2 f2 [bb2 a2] ~ ~ ~ ~>").late(buildStart)
  .s("sine").attack(.01).decay(.6).sustain(.4).release(.2)
  .gain(.7).postgain(sub.mul(buildSec).mul(mixSub))
  .color("yellow")._scope()

// riser
$: s("white*16").attack(.001).decay(.07).sustain(0)
  .hpf(buildP.fmap(p => 400 + p * 9000))
  .gain(buildP.fmap(p => p * p * .45))
  .postgain(riser.mul(buildSec))
  .color("silver")._punchcard()

// amen riser
$: n("0 ~ 4 ~ ~ 0 4 ~").s("amencutup").cut(7)
  .lpf(buildP.fmap(p => 200 + p * p * 14000))
  .gain(buildP.fmap(p => .4 + p * .5))
  .postgain(riser.mul(buildSec).mul(mixDrum))
  .color("tan")._punchcard()

// gitar peak kayanya
$: s("instreff2/16").fit().chop(32).late(peakStart).hpf(250)
  .gain(.5).postgain(introBg.mul(peakSec).mul(mixMusik))
  .color("khaki")._scope()

// sub peak
$: note("<[c2 d2] eb2 f2 bb2 [g2 d2] eb2 f2 [bb2 a2] [g2 d2] eb2 f2 [bb2 a2] [g2 d2] eb2 f2 [bb2 a2]>").late(peakStart)
  .s("sine").attack(.01).decay(.4).sustain(.5).release(.15).shape(.25)
  .gain(.7).postgain(sub.mul(peakSec).mul(mixSub))
  .color("yellow")._scope()

// chaos peak
$: n(irand(32).segment(32)).s("amencutup").cut(8)
  .sometimesBy(.4, x => x.ply(2))
  .sometimesBy(.2, x => x.speed(-1))
  .degradeBy(.25)
  .hpf(200).lpf(5000).pan(rand.range(.25, .75))
  .gain(.3).postgain(chaos.mul(peakSec).mul(mixDrum).mul(mixChaos))
  .color("crimson")._punchcard()

// vokal chop peak
$: s("vokal").n("<78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93>")
  .splice(16, "<[0 0 ~ 0 4 ~ 4 4 8 ~ 8 [8 8 8] 12 12 [13 13] [14 14 14 14]] [0 ~ [0 0] ~ 2 ~ [2 2] ~ 6 6 6 6 ~ ~ [10 10 10 10] [10 10 10 10]] [3 2 1 0 7 6 5 4 11 10 9 8 15 14 13 12] [0 [0 0] [0 0 0] [0 0 0 0] 8 [8 8] [8 8 8] [8 8 8 8] ~ ~ 12 ~ 14 ~ [15 15 15 15] [15 15 15 15]]>").cut(9)
  .late(peakStart)
  .crush("<16 10 16 8>").pan(sine.range(.1, .9).slow(2))
  .hpf(250).lpf(vokFilter)
  .gain(.8).postgain(peakChop.mul(peakSec).mul(mixChop))
  .color("magenta")._punchcard()

// last outro akhir
$: n("0").s("amencutup").cut(11)
  .room(.6).size(.8)
  .gain(.9).postgain(breaks.mul(outroBar1).mul(mixDrum))
  .color("orange")._punchcard()

// gitar outro
$: s("dongkerintro/4").fit().chop(32).lpf(2500).room(.6).size(.9)
  .gain(outroP.fmap(p => .55 * (1 - p * .9)))
  .postgain(introBg.mul(outroSec).mul(mixMusik))
  .color("gold")._scope()
