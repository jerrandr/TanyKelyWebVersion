import { asset, type Layer } from '../data/figmaArt'

export function Art({ layers }: { layers: readonly Layer[] }) {
  return layers.map(([inset, file, bleed]) => (
    <div key={file} style={{ position: 'absolute', inset }}>
      <div style={{ position: 'absolute', inset: bleed ?? 0 }}>
        <img alt="" src={asset(file)} style={{ display: 'block', width: '100%', height: '100%' }} />
      </div>
    </div>
  ))
}
