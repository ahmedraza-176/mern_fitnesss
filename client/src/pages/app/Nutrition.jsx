import { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Apple, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import api, { assetUrl, uploadImage, errorMessage } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Modal from '../../components/ui/Modal.jsx';
import CalorieTrendChart from '../../components/charts/CalorieTrendChart.jsx';
import { todayKey, formatDate, formatNumber } from '../../lib/format.js';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const addDays = (key, n) => { const d = new Date(`${key}T00:00:00`); d.setDate(d.getDate() + n); return todayKeyOf(d); };
const todayKeyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function Nutrition() {
  const [date, setDate] = useState(todayKey());
  const { data, loading, reload } = useApi(`/nutrition/meals?date=${date}`, [date]);
  const { data: trends, reload: reloadTrends } = useApi('/nutrition/trends?days=14');
  const toast = useToast();
  const [addModal, setAddModal] = useState(null);  

  const target = trends?.calorieTarget || 2200;
  const totals = data?.totals || { calories: 0, protein: 0, carbs: 0, fat: 0 };

  const refreshAll = () => { reload(); reloadTrends(); };

  const deleteItem = async (itemId) => {
    try {
      await api.delete(`/nutrition/meals/${date}/items/${itemId}`);
      toast.success('Removed.');
      refreshAll();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div>
      <div className="grid grid-main-side" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title">
            <div><h2>Food diary</h2><p>{formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="icon-button" onClick={() => setDate((d) => addDays(d, -1))} aria-label="Previous day"><ChevronLeft size={15} /></button>
              <button type="button" className="button button-ghost button-sm" onClick={() => setDate(todayKey())}>Today</button>
              <button type="button" className="icon-button" onClick={() => setDate((d) => addDays(d, 1))} aria-label="Next day" disabled={date >= todayKey()}><ChevronRight size={15} /></button>
            </div>
          </div>

          {loading ? <Spinner /> : (
            <>
              <div style={{ display: 'flex', gap: 18, marginBottom: 18, flexWrap: 'wrap' }}>
                <div><strong style={{ fontSize: 22, fontFamily: 'Manrope,sans-serif' }}>{formatNumber(totals.calories)}</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>of {formatNumber(target)} kcal</div></div>
                <div><strong style={{ fontSize: 15 }}>{formatNumber(totals.protein)}g</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>protein</div></div>
                <div><strong style={{ fontSize: 15 }}>{formatNumber(totals.carbs)}g</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>carbs</div></div>
                <div><strong style={{ fontSize: 15 }}>{formatNumber(totals.fat)}g</strong><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>fat</div></div>
              </div>

              {MEAL_TYPES.map((type) => {
                const meal = data.meals.find((m) => m.type === type);
                const items = meal?.items || [];
                const kcal = items.reduce((n, i) => n + i.calories * i.servingQuantity, 0);
                return (
                  <div className="meal-section" key={type}>
                    <div className="meal-section-head">
                      <h3>{type}{items.length > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}> · {formatNumber(kcal)} kcal</span>}</h3>
                      <button type="button" className="button button-ghost button-sm" onClick={() => setAddModal(type)}><Plus size={12} /> Add food</button>
                    </div>
                    {items.length === 0 ? <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Nothing logged.</p> : items.map((item) => (
                      <FoodItemRow key={item._id} item={item} date={date} onDelete={() => deleteItem(item._id)} onPhotoChanged={refreshAll} />
                    ))}
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="card">
          <div className="card-title"><h2>Calorie trend</h2></div>
          {trends ? <CalorieTrendChart data={trends.series} target={target} /> : <Spinner />}
          {trends && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Averaging {formatNumber(trends.averages.calories)} kcal/day over {trends.loggedDays} logged day{trends.loggedDays === 1 ? '' : 's'} in the last 14.
            </p>
          )}
        </div>
      </div>

      <AddFoodModal mealType={addModal} date={date} onClose={() => setAddModal(null)} onAdded={() => { setAddModal(null); refreshAll(); }} />
    </div>
  );
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

function FoodItemRow({ item, date, onDelete, onPhotoChanged }) {
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) return toast.error('Please choose a JPEG, PNG, WebP or GIF image.');
    if (file.size > MAX_PHOTO_BYTES) return toast.error('That image is too large. The maximum size is 5MB.');

    setUploading(true);
    try {
      await uploadImage(`/nutrition/meals/${date}/items/${item._id}/image`, file);
      onPhotoChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="food-item-row">
      {item.imageUrl && <img src={assetUrl(item.imageUrl)} alt="" className="food-item-thumb" />}
      <div className="meta"><strong>{item.name}</strong><small>{item.servingQuantity} × {item.servingUnit} · {Math.round(item.calories * item.servingQuantity)} kcal</small></div>
      <label className="icon-button button-sm food-item-photo-btn" title={item.imageUrl ? 'Replace photo' : 'Add a photo'} aria-label={item.imageUrl ? 'Replace photo' : 'Add a photo'}>
        {uploading ? <span className="spinner" style={{ width: 13, height: 13, borderWidth: 2 }} /> : <Camera size={13} />}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handlePhoto} disabled={uploading} />
      </label>
      <button type="button" className="icon-button button-sm" style={{ width: 28, height: 28 }} onClick={onDelete} aria-label="Remove"><Trash2 size={13} /></button>
    </div>
  );
}

function AddFoodModal({ mealType, date, onClose, onAdded }) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [custom, setCustom] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', servingUnit: 'serving' });
  const [showCustom, setShowCustom] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setQuery(''); setResults([]); setSelected(null); setQuantity(1); setShowCustom(false);
    setCustom({ name: '', calories: '', protein: '', carbs: '', fat: '', servingUnit: 'serving' });
  }, [mealType]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try { const { data } = await api.get(`/foods?q=${encodeURIComponent(query)}`); setResults(data.foods); }
      catch { /* ignore */ }
      finally { setSearching(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  if (!mealType) return null;

  const submit = async (food) => {
    setSaving(true);
    try {
      await api.post('/nutrition/meals/items', {
        date, mealType, name: food.name, foodId: food._id || undefined, servingQuantity: Number(quantity) || 1,
        servingUnit: food.servingUnit, calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat
      });
      toast.success('Added to your diary.');
      onAdded();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  const submitCustom = async () => {
    if (!custom.name.trim() || custom.calories === '') return toast.error('Enter a name and calories.');
    await submit({ name: custom.name.trim(), servingUnit: custom.servingUnit, calories: Number(custom.calories) || 0, protein: Number(custom.protein) || 0, carbs: Number(custom.carbs) || 0, fat: Number(custom.fat) || 0 });
  };

  return (
    <Modal open onClose={onClose} title={`Add to ${mealType}`}>
      {!showCustom ? (
        <>
          <div className="field" style={{ marginBottom: 14 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 11, top: 12, color: 'var(--text-muted)' }} />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search foods…" style={{ paddingLeft: 32 }} />
            </div>
          </div>
          {searching && <Spinner />}
          {!searching && query && results.length === 0 && <EmptyState icon={Apple} title="No matches" description="Add it as a custom food instead." />}
          <div style={{ maxHeight: 260, overflowY: 'auto' }}>
            {results.map((f) => (
              <button type="button" key={f._id} onClick={() => setSelected(f)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 8px', border: 0, background: selected?._id === f._id ? 'var(--accent-soft)' : 'none', borderRadius: 8, cursor: 'pointer' }}>
                <strong style={{ fontSize: 13 }}>{f.name}</strong>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f.calories} kcal · {f.servingSize}{f.servingUnit} serving</div>
              </button>
            ))}
          </div>
          {selected && (
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'flex-end', gap: 10 }}>
              <label className="field" style={{ flex: 1 }}>Servings ({selected.servingSize}{selected.servingUnit} each)
                <input type="number" min={0.1} step={0.5} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </label>
              <button type="button" className="button button-primary" onClick={() => submit(selected)} disabled={saving}>{saving ? 'Adding…' : 'Add'}</button>
            </div>
          )}
          <button type="button" className="button button-ghost button-sm" style={{ marginTop: 14 }} onClick={() => setShowCustom(true)}><Plus size={12} /> Add a custom food instead</button>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label className="field">Name<input value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="Homemade smoothie" /></label>
          <div className="form-grid">
            <label className="field">Calories<input type="number" min={0} value={custom.calories} onChange={(e) => setCustom({ ...custom, calories: e.target.value })} /></label>
            <label className="field">Serving unit<input value={custom.servingUnit} onChange={(e) => setCustom({ ...custom, servingUnit: e.target.value })} /></label>
            <label className="field">Protein (g)<input type="number" min={0} value={custom.protein} onChange={(e) => setCustom({ ...custom, protein: e.target.value })} /></label>
            <label className="field">Carbs (g)<input type="number" min={0} value={custom.carbs} onChange={(e) => setCustom({ ...custom, carbs: e.target.value })} /></label>
            <label className="field">Fat (g)<input type="number" min={0} value={custom.fat} onChange={(e) => setCustom({ ...custom, fat: e.target.value })} /></label>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button type="button" className="button button-ghost" onClick={() => setShowCustom(false)}>Back to search</button>
            <button type="button" className="button button-primary" onClick={submitCustom} disabled={saving}>{saving ? 'Adding…' : 'Add food'}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
