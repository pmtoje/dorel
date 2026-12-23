"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { categories, PATTERNS, type Product } from "@/lib/products";
import { saveProduct } from "../../actions";

export default function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [previews, setPreviews] = useState<string[]>([]);
  const p = product;

  return (
    <form action={action} className="pform">
      {p?.id && <input type="hidden" name="id" value={p.id} />}
      <div className="panel fields">
        <h3>Details</h3>
        <label>Product name<input name="name" required defaultValue={p?.name} placeholder="e.g. Amaka Ankara Wrap Dress" /></label>
        <label>
          Web address (slug)
          <input name="slug" defaultValue={p?.slug} placeholder="Leave empty to create from the name" />
          <span className="hint">Appears in the link: dorel.ng/product/<em>slug</em></span>
        </label>
        <div className="two">
          <label>
            Category
            <select name="category" defaultValue={p?.category ?? "women"}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
          <label>
            Sold per (fabrics)
            <input name="unit" defaultValue={p?.unit} placeholder='e.g. "per 6 yards" — empty for clothes' />
          </label>
        </div>
        <div className="two">
          <label>Price (₦)<input name="price" type="number" min="0" step="1" required defaultValue={p?.price} /></label>
          <label>
            Was price (₦, optional)
            <input name="compareAt" type="number" min="0" step="1" defaultValue={p?.compareAt} />
            <span className="hint">Fill in to show the item on sale</span>
          </label>
        </div>
        <label>
          Sizes
          <input name="sizes" defaultValue={p?.sizes?.join(", ")} placeholder="XS, S, M, L, XL — empty if no sizes" />
        </label>
        <label>Description<textarea name="description" rows={3} defaultValue={p?.description} /></label>
        <label>
          Details (one per line)
          <textarea name="details" rows={4} defaultValue={p?.details.join("\n")} placeholder={"100% cotton\nMidi length\nHand wash cold"} />
        </label>
      </div>

      <div className="panel fields">
        <h3>Photos</h3>
        {p?.images?.length ? (
          <div className="photo-grid">
            {p.images.map((src, i) => (
              <div key={src} className="photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" />
                <label className="check"><input type="checkbox" name="keepImage" value={src} defaultChecked /> Keep</label>
                <label className="check"><input type="radio" name="cover" value={src} defaultChecked={i === 0} /> Main photo</label>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted small">No photos yet — the store shows a coloured pattern until you add some.</p>
        )}
        <label>
          Add photos
          <input
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))}
          />
          <span className="hint">JPG, PNG or WebP, up to 5 MB each, 8 photos per product. Portrait (4:5) looks best.</span>
        </label>
        {previews.length > 0 && (
          <div className="photo-grid">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="photo-new" />
            ))}
          </div>
        )}
        <h3>Look without photos</h3>
        <div className="two">
          <label>
            Colours
            <input name="colors" defaultValue={p?.colors.join(", ") ?? "#1f1a2e, #c99a3b"} placeholder="#b5532a, #1f1a2e" />
          </label>
          <label>
            Pattern
            <select name="pattern" defaultValue={p?.pattern ?? "plain"}>
              {PATTERNS.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>

        <h3>Visibility</h3>
        <label className="check"><input type="checkbox" name="inStock" defaultChecked={p?.inStock ?? true} /> In stock (untick to show “Sold out”)</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={p?.featured} /> Show in Bestsellers on the home page</label>
        <label className="check"><input type="checkbox" name="isNew" defaultChecked={p?.isNew} /> Show “New” badge</label>
      </div>

      <div className="form-actions">
        {state?.error && <p className="error">{state.error}</p>}
        <button className="btn primary" disabled={pending}>{pending ? "Saving…" : p ? "Save changes" : "Add product"}</button>
        <Link href="/admin/products" className="btn ghost">Cancel</Link>
      </div>
    </form>
  );
}
