const makeBlock = (type = 'paragraph') => ({
  id: crypto.randomUUID(),
  type,
  content: '',
  url: '',
  alt: '',
  caption: '',
})

const blockLabels = {
  paragraph: 'Παράγραφος',
  heading: 'Επικεφαλίδα',
  subheading: 'Υποεπικεφαλίδα',
  list: 'Λίστα',
  quote: 'Παράθεμα',
  image: 'Εικόνα',
  separator: 'Διαχωριστικό',
}

export default function ArticleBlockEditor({ blocks = [], onChange, onUploadImage, uploadNotice = '' }) {
  const update = (id, patch) => onChange(blocks.map((block) => block.id === id ? { ...block, ...patch } : block))
  const add = (type) => onChange([...blocks, makeBlock(type)])
  const remove = (id) => onChange(blocks.filter((block) => block.id !== id))
  const move = (index, direction) => {
    const next = [...blocks]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <section className="mw-block-editor" aria-label="Επεξεργαστής άρθρου">
      <div className="mw-editor-toolbar">
        <span>ΠΡΟΣΘΗΚΗ BLOCK</span>
        {['paragraph', 'heading', 'subheading', 'list', 'quote', 'image', 'separator'].map((type) => (
          <button type="button" key={type} onClick={() => add(type)}>＋ {blockLabels[type]}</button>
        ))}
      </div>
      {uploadNotice && <p className="mw-editor-help" role="status" aria-live="polite">{uploadNotice}</p>}
      <div className="mw-editor-canvas">
        {blocks.length === 0 && <button className="mw-editor-empty" type="button" onClick={() => add('paragraph')}>
          <strong>Ξεκινήστε να γράφετε…</strong><span>Προσθέστε το πρώτο block περιεχομένου.</span>
        </button>}
        {blocks.map((block, index) => (
          <article className={`mw-editor-block block-${block.type}`} key={block.id}>
            <div className="mw-block-controls">
              <span>{blockLabels[block.type] || 'Block'}</span>
              <button type="button" title="Μετακίνηση πάνω" disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
              <button type="button" title="Μετακίνηση κάτω" disabled={index === blocks.length - 1} onClick={() => move(index, 1)}>↓</button>
              <button type="button" title="Διαγραφή block" onClick={() => remove(block.id)}>×</button>
            </div>
            {block.type === 'separator' ? <div className="mw-block-separator" /> :
              block.type === 'image' ? <div className="mw-block-image">
                {block.url ? <img src={block.url} alt={block.alt || ''} /> : <span>＋ Επιλέξτε εικόνα από το πεδίο παρακάτω</span>}
                <input aria-label="Εναλλακτικό κείμενο εικόνας" value={block.alt || ''} onChange={(e) => update(block.id, { alt: e.target.value })} placeholder="Εναλλακτικό κείμενο (alt)" />
                <input aria-label="Λεζάντα εικόνας" value={block.caption || ''} onChange={(e) => update(block.id, { caption: e.target.value })} placeholder="Λεζάντα εικόνας (προαιρετικά)" />
                <label className="mw-image-picker">Επιλογή εικόνας<input type="file" accept="image/*" onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    const url = await onUploadImage(file)
                    if (url) update(block.id, { url })
                  }
                  e.target.value = ''
                }} /></label>
              </div> :
              block.type === 'list' ? <textarea value={block.content || ''} onChange={(e) => update(block.id, { content: e.target.value })} rows={Math.max(3, (block.content || '').split('\n').length)} placeholder="Ένα στοιχείο λίστας ανά γραμμή…" /> :
              block.type === 'quote' ? <textarea value={block.content || ''} onChange={(e) => update(block.id, { content: e.target.value })} rows={3} placeholder="Γράψτε το παράθεμα…" /> :
              <textarea className={`mw-block-text ${block.type}`} value={block.content || ''} onChange={(e) => update(block.id, { content: e.target.value })} rows={block.type === 'paragraph' ? 4 : 2} placeholder={block.type === 'heading' ? 'Επικεφαλίδα ενότητας' : block.type === 'subheading' ? 'Υποεπικεφαλίδα' : 'Γράψτε το κείμενό σας…'} />}
          </article>
        ))}
      </div>
      <button className="mw-add-block-bottom" type="button" onClick={() => add('paragraph')}>＋ Προσθήκη παραγράφου</button>
      <p className="mw-editor-help">Κάθε τμήμα είναι ανεξάρτητο block. Μπορείτε να αλλάξετε τη σειρά του με τα βελάκια.</p>
    </section>
  )
}
