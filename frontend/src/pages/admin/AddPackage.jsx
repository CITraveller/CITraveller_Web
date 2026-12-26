import HomepageSectionsSelector from '../../components/admin/HomepageSectionsSelector';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Plus, Trash2, ChevronDown, ChevronUp,
  Upload, X, MapPin, Star, Utensils, Hotel, Calendar,
  Users, Tag, Check, Zap
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import DestinationMultiSelect from '../../components/admin/DestinationMultiSelect';
import { apiFetch } from '../../services/apiClient';
import { categoryService } from '../../services/categoryService';
import '../../styles/admin/AdminAddPackage.css';

/* ── Constants ─────────────────────────────────────────────────── */
const MEAL_PLANS   = ['No Meals', 'Breakfast Only', 'Breakfast & Dinner', 'All Meals (AP)', 'Half Board', 'Full Board'];
const HOTEL_CATS   = ['1 Star', '2 Star', '3 Star', '4 Star', '5 Star', 'Boutique', 'Resort', 'Homestay', 'Budget'];

const emptyDay = (n) => ({
  id: Date.now() + n, day: n, location: '', title: '', description: '',
  mealPlan: 'No Meals', hotelName: '', hotelCategory: '3 Star', activities: '',
});

/* ── Sub-components ─────────────────────────────────────────────── */
function Field({ label, icon: Icon, required, children, hint, full }) {
  return (
    <div className={`aap-field${full ? ' full' : ''}`}>
      <label className="aap-field-label">
        {Icon && <Icon size={11} color="#F5A623" />}
        {label}
        {required && <span className="aap-field-required">*</span>}
      </label>
      {children}
      {hint && <span className="aap-field-hint">{hint}</span>}
    </div>
  );
}

function Section({ emoji, title, sub, children }) {
  return (
    <div className="aap-section">
      <div className="aap-section-header">
        <span className="aap-section-emoji">{emoji}</span>
        <div>
          <h3 className="aap-section-title">{title}</h3>
          {sub && <p className="aap-section-sub">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────── */
export default function AddPackage() {
  const navigate = useNavigate();
  const fileRef  = useRef();

  const [step,         setStep]         = useState(1);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [success,      setSuccess]      = useState('');
  const [images,       setImages]       = useState([]);          // { file, preview }
  const [destinations, setDestinations] = useState([]);
  const [categories,   setCategories]   = useState([]);
  const [openDays,     setOpenDays]     = useState([1]);
  const [inclusions,   setInclusions]   = useState(['Hotel accommodation', 'Daily breakfast', 'Private AC vehicle & transfers']);
  const [exclusions,   setExclusions]   = useState(['Airfare / train tickets', 'Personal expenses & tips']);
  const [itinerary,    setItinerary]    = useState([emptyDay(1)]);

  const [form, setForm] = useState({
    title:          '',
    destination_id: '',
    destination_ids: [],
    destination:    '',
    description:    '',
    days:           '',
    nights:         '',
    min_travelers:  '1',
    max_travelers:  '',
    price:          '',
    offer_percent:  '0',
    category:       '',
    hotel_rating:   '',
    featured:       false,
  });
  const [homepageSections, setHomepageSections] = useState([]);

  const set  = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: val };
      if (k === 'days' && val && Number(val) >= 1 && (!f.nights || Number(f.nights) === Math.max(0, Number(f.days) - 1))) {
        next.nights = String(Math.max(0, Number(val) - 1));
      }
      return next;
    });
  };
  const setB = (k) => ()  => setForm((f) => ({ ...f, [k]: !f[k] }));
  const numericPrice = Number(form.price || 0);
  const numericDisc  = Math.min(90, Math.max(0, Number(form.offer_percent || 0)));
  const finalPrice   = numericPrice > 0 ? Math.round(numericPrice * (1 - numericDisc / 100)) : 0;

  const STEPS = [
    { id: 1, label: '1. Basics & Price' },
    { id: 2, label: '2. Photos' },
    { id: 3, label: '3. Day-by-Day Plan' },
    { id: 4, label: '4. Inclusions & Publish' },
  ];

  /* ── Load destinations ── */
  useEffect(() => {
    apiFetch('/api/destinations')
      .then((r) => r.json())
      .then((data) => setDestinations(Array.isArray(data) ? data : data.data || []))
      .catch(() => setDestinations([]));

    categoryService
      .list()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  /* ── Image helpers ── */
  const addImages   = (files) => {
    const remaining = 4 - images.length;
    const toAdd = Array.from(files).slice(0, remaining).map((f) => ({
      file: f, preview: URL.createObjectURL(f),
    }));
    setImages((p) => [...p, ...toAdd]);
  };
  const removeImage = (i) => setImages((p) => {
    URL.revokeObjectURL(p[i].preview);
    return p.filter((_, idx) => idx !== i);
  });

  /* ── List helpers ── */
  const addItem    = (setter)       => setter((p) => [...p, '']);
  const removeItem = (setter, i)    => setter((p) => p.filter((_, idx) => idx !== i));
  const updateItem = (setter, i, v) => setter((p) => p.map((x, idx) => idx === i ? v : x));

  /* ── Itinerary helpers ── */
  const addDay    = () => { const n = itinerary.length + 1; setItinerary((p) => [...p, emptyDay(n)]); setOpenDays((p) => [...p, n]); };
  const removeDay = (id) => setItinerary((p) => p.filter((d) => d.id !== id).map((d, i) => ({ ...d, day: i + 1 })));
  const updateDay = (id, k, v) => setItinerary((p) => p.map((d) => d.id === id ? { ...d, [k]: v } : d));
  const toggleDay = (n) => setOpenDays((p) => p.includes(n) ? p.filter((x) => x !== n) : [...p, n]);

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();

      // Core fields
      const selectedDestinationIds = form.destination_ids.length
        ? form.destination_ids
        : form.destination_id
          ? [form.destination_id]
          : [];
      fd.append('title',         form.title);
      fd.append('destination_id', selectedDestinationIds[0] || '');
      fd.append('destination_ids', JSON.stringify(selectedDestinationIds));
      fd.append('description',   form.description);
      fd.append('days',          form.days);
      fd.append('nights',        form.nights);
      fd.append('max_travelers', form.max_travelers);
      fd.append('price',         form.price);
      fd.append('discount',      form.offer_percent);
      fd.append('package_type',  form.category);
      fd.append('hotel_rating',  form.hotel_rating);
      fd.append('featured',      form.featured ? 'true' : 'false');
      fd.append('homepage_sections', JSON.stringify(homepageSections));

      images.slice(0, 4).forEach((img, i) => {
        fd.append(i === 0 ? 'image' : 'images', img.file);
      });

      fd.append('inclusions', JSON.stringify(inclusions.filter(Boolean)));
      fd.append('exclusions', JSON.stringify(exclusions.filter(Boolean)));
      fd.append('itinerary',  JSON.stringify(itinerary.map((d) => ({
        day:           d.day,
        title:         d.title || `Day ${d.day}`,
        location:      d.location,
        description:   d.description,
        mealPlan:      d.mealPlan,
        hotelName:     d.hotelName,
        hotelCategory: d.hotelCategory,
        activities:    d.activities,
      }))));

      const res = await apiFetch('/api/packages', {
        method: 'POST',
        body:   fd,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Server error ${res.status}`);
      }

      setSuccess('✅ Package published successfully!');
      setTimeout(() => navigate('/admin/packages'), 1800);
    } catch (err) {
      setError(err.message || 'Failed to create package');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F5F0E8' }}>
      <AdminSidebar />

      <div style={{ flex: 1, overflow: 'auto' }} className="aap-root">
        {/* ── Topbar ── */}
        <div className="aap-topbar">
          <button onClick={() => navigate('/admin/packages')} className="aap-back-btn">
            <ArrowLeft size={14} /> Back
          </button>
          <div>
            <h1 className="aap-topbar-title">Add New Package</h1>
            <p className="aap-topbar-sub">Fill in details and publish directly</p>
          </div>
        </div>

        <div className="aap-content">
          {error   && <div className="aap-alert-error">⚠️ {error}</div>}
          {success && <div className="aap-alert-success">{success}</div>}

          {/* Guided 4-Step Progress Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {STEPS.map((s) => {
              const isCurrent = step === s.id;
              const isDone = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  style={{
                    flex: '1 1 150px',
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: isCurrent ? '2px solid #f59e0b' : '1px solid #e2e8f0',
                    background: isCurrent ? '#fffbeb' : isDone ? '#ecfdf5' : '#ffffff',
                    color: isCurrent ? '#92400e' : isDone ? '#15803d' : '#475569',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  {isDone ? '✓ ' : ''}{s.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="aap-form">

            {/* ── STEP 1: BASIC INFO & PRICE ── */}
            {step === 1 && (
            <Section emoji="🗺️" title="Step 1: Basic Details & Pricing" sub="Enter the package name, destination, duration, and price">
              <div className="aap-basic-fields">
                <div className="aap-grid-2">
                  <Field label="Package Title" icon={Tag} required>
                    <input className="aap-input" type="text" placeholder="e.g. Enchanting Kerala — 6 Days" value={form.title} onChange={set('title')} required />
                  </Field>
                  <Field label="Destinations" icon={MapPin} required>
                    <DestinationMultiSelect
                      destinations={destinations}
                      selectedIds={form.destination_ids}
                      required
                      onChange={(ids) => {
                        const primary = ids[0] || '';
                        const sel = destinations.find((d) => String(d.id) === primary);
                        setForm((f) => ({
                          ...f,
                          destination_ids: ids,
                          destination_id: primary,
                          destination: sel?.name || '',
                        }));
                      }}
                    />
                    {destinations.length === 0 && (
                      <span className="aap-inline-note">No destinations yet - add one first.</span>
                    )}
                  </Field>
                </div>

                <Field label="Short Overview" full>
                  <textarea className="aap-input" rows={3} placeholder="Write 2–3 lines describing what makes this trip special..." value={form.description} onChange={set('description')} style={{ resize: 'vertical' }} />
                </Field>

                <div className="aap-grid-4">
                  <Field label="Days"    icon={Calendar} required><input className="aap-input" type="number" min="1" placeholder="6"  value={form.days}          onChange={set('days')}          required /></Field>
                  <Field label="Nights"  required>                 <input className="aap-input" type="number" min="0" placeholder="5"  value={form.nights}        onChange={set('nights')}        required /></Field>
                  <Field label="Min Travellers" icon={Users}>      <input className="aap-input" type="number" min="1" placeholder="1"  value={form.min_travelers} onChange={set('min_travelers')} /></Field>
                  <Field label="Max Travellers">                   <input className="aap-input" type="number" min="1" placeholder="20" value={form.max_travelers} onChange={set('max_travelers')} /></Field>
                </div>

                <div className="aap-grid-3">
                  <Field label="Base Price (₹ / person)" required><input className="aap-input" type="number" min="0" step="100" placeholder="25000" value={form.price}         onChange={set('price')}         required /></Field>
                  <Field label="Discount (%)" hint={finalPrice > 0 ? `Customer sees: ₹${finalPrice.toLocaleString('en-IN')} / person` : 'Optional (0–90)'}><input className="aap-input" type="number" min="0" max="90" placeholder="0"    value={form.offer_percent} onChange={set('offer_percent')} /></Field>
                  <Field label="Category">
                    <select className="aap-input" value={form.category} onChange={set('category')}>
                      <option value="">Select…</option>
                      {categories.map((c) => <option key={c.slug || c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </Field>
                </div>

                <div className="aap-admin-row">
                  <Field label="Hotel Star Category" icon={Star} hint="Shown on package card (e.g. 3 or 4)">
                    <input className="aap-input" type="number" min="1" max="5" step="0.5" placeholder="e.g. 4" value={form.hotel_rating} onChange={set('hotel_rating')} />
                  </Field>

                  <Field label="Highlight on Website" hint="Pin to top of package listings">
                    <div
                      className={`aap-toggle-wrap${form.featured ? ' active' : ''}`}
                      onClick={setB('featured')}
                    >
                      <div className={`aap-toggle-track${form.featured ? ' on' : ''}`}>
                        <div className="aap-toggle-thumb" />
                      </div>
                      <span className="aap-toggle-label">
                        {form.featured ? '⚡ Featured Package' : 'Standard Listing'}
                      </span>
                    </div>
                  </Field>
                </div>
                <div className="aap-homepage-section-slot">
                  <HomepageSectionsSelector value={homepageSections} onChange={setHomepageSections} />
                </div>
              </div>
            </Section>
            )}

            {/* ── STEP 2: PHOTOS ── */}
            {step === 2 && (
            <Section emoji="🖼️" title="Step 2: Upload Package Photos" sub="Add 3–4 crisp photos (the first photo becomes the main cover)">
              <div className="aap-section-note">Accepted: JPG, PNG, WEBP · Automatic web compression applied on upload</div>
              <div className="aap-images-grid">
                {images.map((img, i) => (
                  <div key={i} className="img-slot">
                    <img src={img.preview} alt="" />
                    <button type="button" className="img-del" onClick={() => removeImage(i)}><X size={12} color="#C62828" /></button>
                    {i === 0 && <div className="aap-cover-badge">COVER</div>}
                  </div>
                ))}
                {images.length < 4 && (
                  <div onClick={() => fileRef.current.click()} className="aap-add-photo-btn">
                    <Upload size={20} color="#C8924A" />
                    <span className="aap-add-photo-label">
                      Add Photo<br />
                      <span className="aap-add-photo-count">{4 - images.length} left</span>
                    </span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={(e) => addImages(e.target.files)} />
            </Section>
            )}

            {/* ── STEP 3: DAY-BY-DAY PLAN ── */}
            {step === 3 && (
            <Section emoji="📅" title="Step 3: Day-by-Day Itinerary" sub="Add a short plan for each day of the trip">
              <div className="aap-itin-list">
                {itinerary.map((day) => {
                  const isOpen = openDays.includes(day.day);
                  return (
                    <div key={day.id} className="day-card">
                      <div onClick={() => toggleDay(day.day)} className={`aap-day-header${isOpen ? ' open' : ''}`}>
                        <div className="aap-day-header-left">
                          <div className="aap-day-num">{day.day}</div>
                          <div>
                            <span className="aap-day-label">Day {day.day}</span>
                            {day.title    && <span className="aap-day-title-span">— {day.title}</span>}
                            {!day.title && day.location && <span className="aap-day-loc-span">📍 {day.location}</span>}
                          </div>
                        </div>
                        <div className="aap-day-header-right">
                          {itinerary.length > 1 && (
                            <button type="button" onClick={(e) => { e.stopPropagation(); removeDay(day.id); }} className="aap-day-remove-btn"><Trash2 size={14} /></button>
                          )}
                          {isOpen ? <ChevronUp size={17} color="#F5A623" /> : <ChevronDown size={17} color="#9E9E9E" />}
                        </div>
                      </div>

                      {isOpen && (
                        <div className="aap-day-body">
                          <div className="aap-grid-2">
                            <Field label="Day Heading">
                              <input className="aap-input" type="text" placeholder="e.g. Arrival in Kochi & Drive to Munnar"
                                value={day.title} onChange={(e) => updateDay(day.id, 'title', e.target.value)} />
                            </Field>
                            <Field label="Place / City" icon={MapPin}>
                              <input className="aap-input" type="text" placeholder="e.g. Munnar"
                                value={day.location} onChange={(e) => updateDay(day.id, 'location', e.target.value)} />
                            </Field>
                          </div>
                          <Field label="What Happens Today">
                            <textarea className="aap-input" rows={3}
                              placeholder="Sightseeing, experiences, and travel highlights for this day…"
                              value={day.description} onChange={(e) => updateDay(day.id, 'description', e.target.value)}
                              style={{ resize: 'vertical' }} />
                          </Field>
                          <Field label="Meals Included" icon={Utensils}>
                            <select className="aap-input aap-meal-select" value={day.mealPlan} onChange={(e) => updateDay(day.id, 'mealPlan', e.target.value)}>
                              {MEAL_PLANS.map((m) => <option key={m}>{m}</option>)}
                            </select>
                          </Field>
                          <div className="aap-accommodation-box">
                            <div className="aap-accommodation-title">
                              <Hotel size={14} color="#F5A623" /> Overnight Stay (Optional)
                            </div>
                            <div className="aap-grid-2">
                              <Field label="Hotel Name">
                                <input className="aap-input" type="text" placeholder="e.g. Similar 3-Star / 4-Star Resort"
                                  value={day.hotelName} onChange={(e) => updateDay(day.id, 'hotelName', e.target.value)} />
                              </Field>
                              <Field label="Hotel Category" icon={Star}>
                                <select className="aap-input" value={day.hotelCategory} onChange={(e) => updateDay(day.id, 'hotelCategory', e.target.value)}>
                                  {HOTEL_CATS.map((h) => <option key={h}>{h}</option>)}
                                </select>
                              </Field>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                <button type="button" onClick={addDay} className="aap-add-day-btn">
                  <Plus size={18} /> Add Day {itinerary.length + 1}
                </button>
              </div>
            </Section>
            )}

            {/* ── STEP 4: INCLUSIONS & PUBLISH ── */}
            {step === 4 && (
            <Section emoji="✅" title="Step 4: What's Included & Excluded" sub="Common items are pre-filled — edit or add your own">
              <div className="aap-incl-excl-grid">
                <div>
                  <div className="aap-list-header-green">✅ Included</div>
                  {inclusions.map((item, i) => (
                    <div key={i} className="aap-list-row">
                      <Check size={14} color="#4CAF50" className="aap-list-icon" />
                      <input className="aap-input" style={{ flex: 1 }} type="text"
                        placeholder="Add included item"
                        value={item} onChange={(e) => updateItem(setInclusions, i, e.target.value)} />
                      {inclusions.length > 1 && (
                        <button type="button" onClick={() => removeItem(setInclusions, i)} className="aap-list-remove-btn"><Trash2 size={14} /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addItem(setInclusions)} className="aap-add-incl-btn"><Plus size={14} /> Add Inclusion</button>
                </div>
                <div>
                  <div className="aap-list-header-red">❌ Excluded</div>
                  {exclusions.map((item, i) => (
                    <div key={i} className="aap-list-row">
                      <X size={14} color="#EF4444" className="aap-list-icon" />
                      <input className="aap-input" style={{ flex: 1 }} type="text"
                        placeholder="Add excluded item"
                        value={item} onChange={(e) => updateItem(setExclusions, i, e.target.value)} />
                      {exclusions.length > 1 && (
                        <button type="button" onClick={() => removeItem(setExclusions, i)} className="aap-list-remove-btn"><Trash2 size={14} /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addItem(setExclusions)} className="aap-add-excl-btn"><Plus size={14} /> Add Exclusion</button>
                </div>
              </div>
            </Section>
            )}

            {/* ── STEP NAVIGATION & PUBLISH ── */}
            <div className="aap-actions">
              {step > 1 ? (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="aap-cancel-btn">
                  ← Previous Step
                </button>
              ) : (
                <button type="button" onClick={() => navigate('/admin/packages')} className="aap-cancel-btn">
                  Cancel
                </button>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                {step < 4 ? (
                  <button type="button" onClick={() => setStep((s) => s + 1)} className="aap-submit-btn">
                    Next Step →
                  </button>
                ) : null}
                <button type="submit" disabled={loading} className="aap-submit-btn">
                  {loading ? '⏳ Publishing…' : '🚀 Publish Package'}
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
