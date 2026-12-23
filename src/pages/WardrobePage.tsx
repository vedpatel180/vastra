import React, { useMemo, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductsSync } from '../data/api';
import { findWardrobeMatches } from '../utils/wardrobe';
import { ProductCard } from '../components/ProductCard';
import { GarmentArt } from '../components/GarmentArt';
import type { GarmentType } from '../types';

const COLOR_SWATCHES = [
  { name: 'Ivory', hex: '#EDE8DC' },
  { name: 'Charcoal', hex: '#2C2B29' },
  { name: 'Sindoor Crimson', hex: '#A62639' },
  { name: 'Indigo', hex: '#283D5B' },
  { name: 'Forest Sage', hex: '#3D5A4C' },
  { name: 'Sandstone', hex: '#C8BFA9' },
  { name: 'Espresso', hex: '#422C22' },
  { name: 'Ochre Gold', hex: '#C8A464' },
];

const GARMENT_TYPES: GarmentType[] = [
  'kurta',
  'saree',
  'jacket',
  'trousers',
  'dress',
  'shirt',
  'shoe',
  'bag',
  'scarf',
  'jewelry',
];

export function WardrobePage() {
  const { wardrobe, addWardrobeItem, removeWardrobeItem } = useStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<GarmentType>('kurta');
  const [color, setColor] = useState(COLOR_SWATCHES[0]);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Please select an image smaller than 2.5 MB.');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please name this garment (e.g. Black Silk Blazer).');
      return;
    }
    setError('');
    addWardrobeItem({
      name: name.trim(),
      type,
      colorName: color.name,
      colorHex: color.hex,
      imageUrl,
    });
    setName('');
    setImageUrl(undefined);
  };

  const suggestedProducts = useMemo(() => {
    if (wardrobe.length === 0) return [];
    return getProductsSync()
      .map((p) => {
        const matches = findWardrobeMatches(p, wardrobe);
        return { product: p, matchCount: matches.length, topScore: matches[0]?.score ?? 0 };
      })
      .filter((x) => x.matchCount > 0)
      .sort((a, b) => b.topScore - a.topScore || b.matchCount - a.matchCount)
      .slice(0, 6)
      .map((x) => x.product);
  }, [wardrobe]);

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-16">
      <div className="max-w-2xl border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-8">
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
          Wardrobe Match
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5F5C56] dark:text-[#A9A59E]">
          Upload photos of clothes you already own and tag their silhouette and colour. VASTRA pairs your pieces across every product page and warns you before buying near-duplicates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Upload Form */}
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-6 bg-[#FFFFFF] dark:bg-[#1A1A18] space-y-5"
        >
          <h2 className="font-display text-2xl font-medium">Add Owned Piece</h2>

          <div>
            <label htmlFor="wardrobe-photo" className="flex flex-col items-center justify-center border border-dashed border-[#1A1918]/25 dark:border-[#F3F2EE]/25 p-6 text-center cursor-pointer hover:border-[#A62639]">
              {imageUrl ? (
                <img src={imageUrl} alt="Preview of uploaded garment" className="w-28 h-32 object-cover" />
              ) : (
                <>
                  <Upload className="w-5 h-5 text-[#5F5C56] dark:text-[#A9A59E]" />
                  <span className="mt-2 text-xs font-medium">Upload photo (optional)</span>
                  <span className="mt-0.5 text-[11px] text-[#5F5C56] dark:text-[#A9A59E]">Stored locally in your browser</span>
                </>
              )}
              <input id="wardrobe-photo" type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            </label>
          </div>

          <div>
            <label htmlFor="wardrobe-name" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
              Piece Name
            </label>
            <input
              id="wardrobe-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sindoor Festive Kurta"
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-transparent"
            />
          </div>

          <div>
            <label htmlFor="wardrobe-type" className="block text-xs mb-1.5 text-[#5F5C56] dark:text-[#A9A59E]">
              Garment Type
            </label>
            <select
              id="wardrobe-type"
              value={type}
              onChange={(e) => setType(e.target.value as GarmentType)}
              className="w-full px-3 py-2.5 text-sm capitalize border border-[#1A1918]/20 dark:border-[#F3F2EE]/20 bg-[#F7F6F3] dark:bg-[#121211]"
            >
              {GARMENT_TYPES.map((g) => (
                <option key={g} value={g} className="capitalize">
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs mb-2 text-[#5F5C56] dark:text-[#A9A59E]">
              Dominant Colour: <strong className="text-[#1A1918] dark:text-[#F3F2EE]">{color.name}</strong>
            </span>
            <div className="grid grid-cols-4 gap-2">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  onClick={() => setColor(sw)}
                  aria-label={`Select colour ${sw.name}`}
                  aria-pressed={color.name === sw.name}
                  className={`h-8 border transition-transform cursor-pointer ${
                    color.name === sw.name
                      ? 'border-[#A62639] scale-105 ring-1 ring-[#A62639]'
                      : 'border-black/20 dark:border-white/20'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-[#A62639] dark:text-[#D94F62]">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-medium bg-[#A62639] hover:bg-[#881D2D] dark:bg-[#D94F62] dark:hover:bg-[#E56879] text-white cursor-pointer"
          >
            Save to Wardrobe
          </button>
        </form>

        {/* Owned Items Grid */}
        <div className="lg:col-span-8">
          <h2 className="font-display text-2xl font-medium mb-6">
            Your Closet ({wardrobe.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {wardrobe.map((item) => (
              <div
                key={item.id}
                className="border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 bg-[#FFFFFF] dark:bg-[#1A1A18] flex flex-col"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#EFEDE8] dark:bg-[#1E1E1B]">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <GarmentArt type={item.type} colorHex={item.colorHex} className="w-full h-full" />
                  )}
                </div>
                <div className="p-3.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate text-[#1A1918] dark:text-[#F3F2EE]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#5F5C56] dark:text-[#A9A59E] capitalize">
                      {item.type} · {item.colorName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWardrobeItem(item.id)}
                    aria-label={`Remove ${item.name} from wardrobe`}
                    className="p-1 text-[#5F5C56] hover:text-[#A62639] dark:hover:text-[#D94F62] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Outfit Pairing Recommendations */}
      {suggestedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#1A1918]/10 dark:border-[#F3F2EE]/10">
          <h2 className="font-display text-3xl font-medium mb-2">
            Best Pairings from VASTRA
          </h2>
          <p className="text-sm text-[#5F5C56] dark:text-[#A9A59E] mb-8">
            Selected by balancing silhouette pairings and colour harmony with your closet.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {suggestedProducts.map((p) => (
              <ProductCard key={p.id} product={p} showDuplicateHint />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
