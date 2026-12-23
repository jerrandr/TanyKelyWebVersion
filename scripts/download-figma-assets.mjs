/* global fetch, Buffer, console */
// Usage : node scripts/download-figma-assets.mjs (liens valables 7 jours, à partir du 23/12/2026)
import { mkdir, writeFile } from 'node:fs/promises'
const base = 'https://www.figma.com/api/mcp/asset/610c6117-9ab7-4209-9b3e-c3c8e4cf049f/'
const files = ['d6cc56844f26066c.svg', 'b97fcec7b50a6160.svg', '6d6b3568a3bf9654.svg', '8912b5dff3f426f8.svg', '82766f9da519d7fb.svg', '353bbe017900d37e.svg', 'aa4e4b82f147597c.svg', 'afcd1df5e8e14ee8.svg', '7728fe6f41df32fb.svg', 'a637aa6f245df7e9.svg', '4695d2712b6d0538.svg', '5320cda5afb85449.svg', 'c03d3a23d5994935.svg', '20ed0cc3e3d720c1.svg', '70b0a9999805511d.svg', '2f37a8d2a81eb954.svg', 'a2e59aab5be9d69b.svg', 'f6450f017c1140d5.svg', 'a032ea0cfa5789a3.svg', '2d4195058e71e20c.svg', '0f8b7f87544b155c.svg', '7fbe1f639115ff99.svg', '1bc68856f997a418.svg', '5fe882d65d6171a9.svg', '12dd5a09f2595b50.svg', '3e5f0df575316abf.svg', '8cfaa6fd141a6021.svg', 'a8ff206d3e9cf8c9.svg', 'dcbbc6b358096512.svg', '1d84aea1bf84c4c2.svg', 'c90cc1d1809bb2ae.svg', '20fde998476a9ad2.svg', 'a69cdef83ac170fe.svg', 'aef71d3134abff90.svg', 'd96c032f9a5ae278.svg', 'abc72aeaac2644c0.svg', '74f74590aa57fd99.svg', '9ece497a66450e86.svg', '2858a58231ab116b.svg', '21afb854b9945aca.svg', '8ab20535efabecc7.svg', 'c36ba58b3497c612.svg', 'fd4439f27fbb0ca8.svg', '3644929ab0298f23.svg', 'f3bf4a085d590e92.svg', '5a3f7f04a624748f.svg', 'e838459cac043b66.svg', '5b34488c22735cb6.svg', 'fdcd005e82328f0e.svg', '000faba4acc27831.svg', '03250d8146676f96.svg', '2e4cb1755b32acbf.svg', 'ebae8d05b21c9400.svg', 'c65aacab44f1a853.svg', '9ff701d7263a20da.svg', 'd79a9d45c7c3bae1.svg', '392f88855c5ec9e4.svg', '9e1c92f9893484d6.svg', '391d4acf1da19b40.svg', '321680dc4c9fffd9.svg', '4b9080e09a1a318c.svg', 'ce114c25f6fb8431.svg', '927f275823b468ac.png', '5555060b15003946.svg', '0a7d0f386ce850ca.svg', '13af68b10b1441f7.svg', '084e9fc36d126e83.svg', '807ddd729eef9e6b.svg']
await mkdir('public/figma', { recursive: true })
for (const file of files) {
  const response = await fetch(base + file)
  if (!response.ok) throw new Error(`${file} : HTTP ${response.status}`)
  await writeFile(`public/figma/${file}`, Buffer.from(await response.arrayBuffer()))
}
console.log(`${files.length} images enregistrées dans public/figma`)
