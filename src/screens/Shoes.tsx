import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Drawer } from '../components/Drawer'
import { ListScreen } from '../components/ListScreen'
import { Button } from '../components/ui/Button'
import { Field } from '../components/ui/Field'
import { Select } from '../components/ui/Select'
import { ShoePicture } from '../components/ui/ShoePicture'
import { StatusMark } from '../components/ui/StatusMark'
import { useToast } from '../components/ui/Toast'
import { shoesPerPage } from '../config'
import { colors, pairsLeft, shapes, shoeStatus, sizes, statusOfShoe, type Color, type Shape, type Shoe } from '../data/shoes'
import { money } from '../lib/format'

type Props = {
  shoes: Shoe[]
  /** Adds the shoe, or replaces the one with the same id. */
  onSave: (shoe: Shoe) => void
  /** Returns a function that puts the shoe back. */
  onRemove: (id: string) => () => void
}

const pairs = (count: number) => `${count} ${count === 1 ? 'pair' : 'pairs'}`

function ShoeCard({ shoe }: { shoe: Shoe }) {
  const status = statusOfShoe(shoe)
  return (
    <>
      <ShoePicture photo={shoe.photo} text="Add your shoe photo here" className={`aspect-4/3 w-full transition-colors group-hover:border-ink-mute ${shoe.visible ? '' : 'opacity-50'}`} />
      <span className="mt-3 flex flex-wrap justify-between gap-x-3">
        <span className="font-medium">{shoe.name}</span>
        <span className="tabular-nums">{money(shoe.price)}</span>
      </span>
      <span className="mt-1 flex flex-wrap justify-between gap-x-3 text-sm text-ink-soft">
        <span className="inline-flex items-center gap-2">
          <span style={{ backgroundColor: colors[shoe.color].hex }} className="size-3 rounded-full border border-line-strong" />
          {colors[shoe.color].name}
        </span>
        <StatusMark status={status === 'low' ? { ...shoeStatus.low, label: `${pairs(pairsLeft(shoe))} left` } : shoeStatus[status]} />
      </span>
    </>
  )
}

export function Shoes({ shoes, onSave, onRemove }: Props) {
  const [draft, setDraft] = useState<Shoe | null>(null)
  const count = (status: string) => shoes.filter((shoe) => statusOfShoe(shoe) === status).length
  const [low, soldOut] = [count('low'), count('soldout')]
  const newShoe = () => setDraft({ id: String(Date.now()), name: '', shape: 'sneaker', color: 'chalk', price: 0, about: '', visible: false, stock: {} })

  return (
    <>
      <ListScreen
        title="Shoes"
        noun="shoes"
        summary={low + soldOut ? `${low} low on stock and ${soldOut} sold out.` : 'Every shoe is well stocked.'}
        rows={shoes}
        pageSize={shoesPerPage}
        card={(shoe) => <ShoeCard shoe={shoe} />}
        tabs={Object.entries(shoeStatus).map(([value, { label }]) => ({ value, label }))}
        tabOf={statusOfShoe}
        searchText={(shoe) => `${shoe.name} ${colors[shoe.color].name} ${shapes[shoe.shape]}`}
        action={<Button onClick={newShoe}><Plus size={17} aria-hidden="true" /> Add shoe</Button>}
        detail={(shoe, { onClose }) => <ShoeEditor key={shoe.id} shoe={shoe} onSave={onSave} onRemove={onRemove} onClose={onClose} />}
      />
      {draft && <ShoeEditor shoe={draft} isNew onSave={onSave} onRemove={onRemove} onClose={() => setDraft(null)} />}
    </>
  )
}

function ShoeEditor({ shoe, isNew, onSave, onRemove, onClose }: { shoe: Shoe; isNew?: boolean; onClose: () => void } & Pick<Props, 'onSave' | 'onRemove'>) {
  const toast = useToast()
  // Numbers stay text while you type, so a field can be empty.
  const [start] = useState(() => ({
    name: shoe.name,
    price: shoe.price ? String(shoe.price) : '',
    about: shoe.about,
    shape: shoe.shape,
    photo: shoe.photo,
    color: shoe.color,
    visible: shoe.visible,
    stock: Object.fromEntries(sizes.map((size) => [size, String(shoe.stock[size] ?? 0)])),
  }))
  const [form, setForm] = useState(start)
  const [errors, setErrors] = useState<{ photo?: string; name?: string; price?: string; stock?: string }>({})
  const [leaving, setLeaving] = useState(false)
  const changed = JSON.stringify(form) !== JSON.stringify(start)
  const total = Object.values(form.stock).reduce((sum, value) => sum + (Number(value) || 0), 0)
  const edit = (change: Partial<typeof form>) => {
    setForm({ ...form, ...change })
    setErrors({})
    setLeaving(false)
  }

  function addPhoto(file?: File) {
    if (!file) return
    // SVG files can carry scripts, so only plain photo formats are allowed.
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setErrors({ photo: 'Choose a JPG, PNG or WebP photo.' })
    // The photo stays in this browser. Upload the file here and use its address.
    edit({ photo: URL.createObjectURL(file) })
  }

  function save() {
    const name = form.name.trim()
    const price = Number(form.price)
    const found: typeof errors = {}
    if (!name) found.name = 'Give the shoe a name.'
    if (!(price > 0)) found.price = 'Enter a price above 0.'
    if (Object.values(form.stock).some((value) => !/^\d*$/.test(value))) found.stock = 'Use whole numbers, 0 or more.'
    setErrors(found)
    setLeaving(false)
    if (Object.keys(found).length) return
    const stock = Object.fromEntries(sizes.map((size) => [size, Number(form.stock[size])]))
    onSave({ ...shoe, ...form, name, price, stock })
    onClose()
    toast(isNew ? `${name} added` : 'Changes saved')
  }

  function remove() {
    onClose()
    toast(`${shoe.name} deleted`, onRemove(shoe.id))
  }

  const saveButton = <Button onClick={save}>{isNew ? 'Add shoe' : 'Save changes'}</Button>
  const footer = leaving ? (
    <>
      <p role="alert" className="mb-2 w-full">You have changes that are not saved.</p>
      {saveButton}
      <Button variant="danger" onClick={onClose}>Discard changes</Button>
    </>
  ) : (
    <>
      {saveButton}
      {!isNew && <Button variant="danger" className="ml-auto" onClick={remove}>Delete</Button>}
    </>
  )

  return (
    <Drawer title={isNew ? 'Add shoe' : 'Edit shoe'} onClose={() => (changed && !leaving ? setLeaving(true) : onClose())} footer={footer}>
      <div className="grid gap-6">
        <div>
          <label className="relative block cursor-pointer rounded-xl has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-text">
            <span className="sr-only">Shoe photo</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                addPhoto(event.target.files?.[0])
                event.target.value = ''
              }}
              className="sr-only"
            />
            <ShoePicture photo={form.photo} text="Add your shoe photo here" className="aspect-16/9 w-full transition-colors hover:border-ink-mute" />
          </label>
          {errors.photo && <p role="alert" className="mt-2 text-sm text-danger">{errors.photo}</p>}
          {form.photo && (
            <div className="mt-2 flex items-center justify-between text-sm text-ink-mute">
              Click the photo to change it.
              <button type="button" onClick={() => edit({ photo: undefined })} className="h-9 rounded-lg px-2 text-ink-soft hover:text-ink">Remove photo</button>
            </div>
          )}
        </div>

        <div className="grid items-end gap-x-4 gap-y-6 sm:grid-cols-2">
          <Field label="Style">
            {(control) => (
              <Select {...control} value={form.shape} onChange={(event) => edit({ shape: event.target.value as Shape })}>
                {Object.entries(shapes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </Select>
            )}
          </Field>
          <fieldset>
            <legend className="mb-2 font-medium">Color <span className="ml-1 font-normal text-ink-mute">{colors[form.color].name}</span></legend>
            <div className="flex h-11 items-center justify-between max-sm:max-w-64">
              {(Object.keys(colors) as Color[]).map((color) => (
                <label key={color} title={colors[color].name} className="relative grid h-9 w-7 cursor-pointer place-items-center">
                  <input type="radio" name="color" aria-label={colors[color].name} checked={form.color === color} onChange={() => edit({ color })} className="peer sr-only" />
                  <span style={{ backgroundColor: colors[color].hex }} className="size-5.5 rounded-full border border-line-strong outline-offset-2 outline-ink-mute peer-checked:outline-2 peer-focus-visible:outline-2 peer-focus-visible:outline-accent-text" />
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="grid grid-cols-[1fr_8rem] gap-4">
          <Field label="Name" error={errors.name}>
            {(control) => <input {...control} value={form.name} onChange={(event) => edit({ name: event.target.value })} className="field aria-invalid:border-danger" />}
          </Field>
          <Field label="Price" error={errors.price}>
            {(control) => <input {...control} inputMode="decimal" value={form.price} onChange={(event) => edit({ price: event.target.value })} className="field tabular-nums aria-invalid:border-danger" />}
          </Field>
        </div>

        <Field label="Description">
          {(control) => <textarea {...control} rows={3} value={form.about} onChange={(event) => edit({ about: event.target.value })} className="field h-auto! resize-y py-3! leading-relaxed" />}
        </Field>

        <fieldset aria-describedby={errors.stock ? 'stock-error' : undefined}>
          <legend className="font-medium">Stock by size <span className="ml-1 font-normal text-ink-mute">{pairs(total)}</span></legend>
          <div className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-6">
            {sizes.map((size) => (
              <label key={size} className="text-center text-sm text-ink-mute">
                {size}
                <input
                  inputMode="numeric"
                  aria-label={`Pairs in size ${size}`}
                  value={form.stock[size]}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => edit({ stock: { ...form.stock, [size]: event.target.value.trim() } })}
                  className={`field mt-1 px-1! text-center tabular-nums ${Number(form.stock[size]) ? '' : 'text-ink-mute!'}`}
                />
              </label>
            ))}
          </div>
          {errors.stock && <p id="stock-error" className="mt-2 text-sm text-danger">{errors.stock}</p>}
        </fieldset>

        <label className="relative flex cursor-pointer items-center justify-between gap-4 border-t border-line pt-5">
          <span>
            <span className="block font-medium">Show in the store</span>
            <span className="text-sm text-ink-mute">{form.visible ? 'Customers can see this shoe.' : 'Only your team can see this shoe.'}</span>
          </span>
          <input type="checkbox" role="switch" checked={form.visible} onChange={(event) => edit({ visible: event.target.checked })} className="peer sr-only" />
          <span aria-hidden="true" className="h-7 w-12 shrink-0 rounded-full bg-line-strong p-1 transition-colors after:block after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-panel peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-text" />
        </label>
      </div>
    </Drawer>
  )
}
