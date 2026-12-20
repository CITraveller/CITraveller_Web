import HomepageSectionsSelector from '../../components/admin/HomepageSectionsSelector';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Plus, Trash2, ChevronDown, ChevronUp,
  Upload, X, MapPin, Star, Utensils, Hotel, Calendar,
  Users, Tag, Check
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import DestinationMultiSelect from '../../components/admin/DestinationMultiSelect';
import { apiFetch } from '../../services/apiClient';
import { packageService } from '../../services/packageService';
import { categoryService } from '../../services/categoryService';
import { uploadUrl } from '../../utils/imageUrl';
import SlugEditor from '../../components/admin/SlugEditor';
import '../../styles/admin/AdminAddPackage.css';

/* ── Constants ─────────────────────────────────────────────────── */
const MEAL_PLANS = ['No Meals', 'Breakfast Only', 'Breakfast & Dinner', 'All Meals (AP)', 'Half Board', 'Full Board'];
const HOTEL_CATS = ['1 Star', '2 Star', '3 Star', '4 Star', '5 Star', 'Boutique', 'Resort', 'Homestay', 'Budget'];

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

/* ── Helpers ────────────────────────────────────────────────────── */
function safeArray(val) {
  if (!val) return [''];
  if (Array.isArray(val)) return val.length ? val : [''];
  try {
    const p = JSON.parse(val);
    return Array.isArray(p) && p.length ? p : [''];
  } catch { return [val]; }
}

function safeItinerary(val) {
  if (!val) return [emptyDay(1)];
  try {
    const p = typeof val === 'string' ? JSON.parse(val) : val;
    if (!Array.isArray(p) || !p.length) return [emptyDay(1)];
    return p.map((d, i) => ({
      id:            Date.now() + i,
      day:           d.day        || i + 1,
      title:         d.title      || '',
      location:      d.location   || '',
      description:   d.description || '',
      mealPlan:      d.mealPlan   || 'No Meals',
      hotelName:     d.hotelName  || '',
      hotelCategory: d.hotelCategory || '3 Star',
      activities:    d.activities || '',
    }));
  } catch { return [emptyDay(1)]; }
}

function safeImageArray(pkg) {
  const raw = [
    ...safeArray(pkg.images).filter(Boolean),
    pkg.image,
  ].filter(Boolean);

  return [...new Set(raw)];
}

/* ── Main component ─────────────────────────────────────────────── */
export default function EditPackage() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const fileRef   = useRef();

  const [pageLoading,  setPageLoading]  = useState(true);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');
  const [success,      setSuccess]      = useState('');

  const [existingImages, setExistingImages] = useState([]);
  const [homepageSections, setHomepageSections] = useState([]);

  // New local images to upload
  const [images,       setImages]       = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [categories,   setCategories]   = useState([]);
  const [openDays,     setOpenDays]     = useState([1]);
  const [inclusions,   setInclusions]   = useState(['']);
  const [exclusions,   setExclusions]   = useState(['']);
  const [itinerary,    setItinerary]    = useState([emptyDay(1)]);

  const [slug, setSlug] = useState('');
  const [slugOk, setSlugOk] = useState(false);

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

  const set  = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setB = (k) => ()  => setForm((f) => ({ ...f, [k]: !f[k] }));

  /* ── Load data ── */
  useEffect(() => {
    Promise.all([
      apiFetch('/api/destinations').then((r) => r.json()),
      apiFetch(`/api/packages/${id}`).then((r) => r.json()),
      categoryService.list(),
    ])
      .then(([dests, pkg, cats]) => {
        setDestinations(Array.isArray(dests) ? dests : dests.data || []);
        setCategories(Array.isArray(cats) ? cats : []);
        if (pkg.error) { setError(pkg.error); return; }

        setExistingImages(safeImageArray(pkg));
        setSlug(pkg.slug || '');
        setSlugOk(true);
        setForm({
          title:          pkg.title           || '',
          destination_id: String(pkg.destination_id || ''),
          destination_ids: Array.isArray(pkg.destination_ids) && pkg.destination_ids.length
            ? pkg.destination_ids.map(String)
            : pkg.destination_id
              ? [String(pkg.destination_id)]
              : [],
          destination:    pkg.destination     || '',
          description:    pkg.description     || '',
          days:           String(pkg.days     || ''),
          nights:         String(pkg.nights   || ''),
          min_travelers:  String(pkg.min_travelers || '1'),
          max_travelers:  String(pkg.max_travelers || ''),
          price:          String(pkg.price    || ''),
          offer_percent:  String(pkg.discount || '0'),
          category:       pkg.package_type    || '',
          hotel_rating:   String(pkg.hotel_rating || ''),
          featured:       pkg.featured === true || pkg.featured === 'true',
        });
        setHomepageSections(Array.isArray(pkg.homepage_sections) ? pkg.homepage_sections : []);
        setInclusions(safeArray(pkg.inclusions));
        setExclusions(safeArray(pkg.exclusions));
        const itin = safeItinerary(pkg.itinerary);
        setItinerary(itin);
        setOpenDays([itin[0]?.day || 1]);
      })
      .catch((err) => setError(err.message || 'Failed to load package'))
      .finally(() => setPageLoading(false));
  }, [id]);

  /* ── Image helpers ── */
  const addImages   = (files) => {
    const remaining = 4 - existingImages.length - images.length;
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
  const removeDay = (dayId) => setItinerary((p) => p.filter((d) => d.id !== dayId).map((d, i) => ({ ...d, day: i + 1 })));
  const updateDay = (dayId, k, v) => setItinerary((p) => p.map((d) => d.id === dayId ? { ...d, [k]: v } : d));
  const toggleDay = (n) => setOpenDays((p) => p.includes(n) ? p.filter((x) => x !== n) : [...p, n]);

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!slugOk || !slug.trim()) {
      setError('Choose an available URL slug before saving.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();

      const selectedDestinationIds = form.destination_ids.length
        ? form.destination_ids
        : form.destination_id
          ? [form.destination_id]
          : [];

      fd.append('title',         form.title);
      fd.append('slug',          slug);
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
      fd.append('homepage_sections', JSON.stringify(homepageSections));
      fd.append('featured',      form.featured ? 'true' : 'false');

      existingImages.slice(0, 4).forEach((image) => fd.append('existing_images', image));
      images.slice(0, 4 - existingImages.length).forEach((img, i) => {
        const fieldName = existingImages.length === 0 && i === 0 ? 'image' : 'images';
        fd.append(fieldName, img.file);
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

      await packageService.update(id, fd);

      setSuccess('✅ Package updated successfully!');
      setTimeout(() => navigate('/admin/packages'), 1800);
    } catch (err) {
      setError(err.message || 'Failed to update package');
    } finally {
      setLoading(false);
    }
  };

  /* ── Loading skeleton ── */
  if (pageLoading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <AdminSidebar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFF8EF' }}>
          <div style={{ textAlign: 'center', color: '#C8924A' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            <div style={{ fontWeight: 600 }}>Loading package…</div>
          </div>
        </div>
      </div>
    );
  }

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
            <h1 className="aap-topbar-title">Edit Package</h1>
            <p className="aap-topbar-sub">Update details and save changes</p>
          </div>
        </div>

        <div className="aap-content">
          {error   && <div className="aap-alert-error">⚠️ {error}</div>}
          {success && <div className="aap-alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="aap-form">

            {/* ── BASIC INFO ── */}
            <Section emoji="🗺️" title="Basic Information" sub="Core details about your travel package">
              <div className="aap-basic-fields">
                <div className="aap-grid-2">
                  <Field label="Package Title" icon={Tag} required>
                    <input className="aap-input" type="text" placeholder="e.g. Enchanting Kerala — 6 Days" value={form.title} onChange={set('title')} required />
                  </Field>
                  <div className="aap-field full">
                    <SlugEditor
                      type="package"
                      value={slug}
                      onChange={setSlug}
                      excludeId={Number(id)}
                      titleSource={form.title}
                      pathPrefix="/package/"
                      onAvailabilityChange={setSlugOk}
                    />
                  </div>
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
                  </Field>
                </div>

                <Field label="Description" full>
                  <textarea className="aap-input" rows={3} placeholder="What makes this package unique?" value={form.description} onChange={set('description')} style={{ resize: 'vertical' }} />
                </Field>

                <div className="aap-grid-4">
                  <Field label="Days"    icon={Calendar} required><input className="aap-input" type="number" min="1" placeholder="6"  value={form.days}          onChange={set('days')}          required /></Field>
                  <Field label="Nights"  required>                 <input className="aap-input" type="number" min="0" placeholder="5"  value={form.nights}        onChange={set('nights')}        required /></Field>
                  <Field label="Min Pax" icon={Users}>             <input className="aap-input" type="number" min="1" placeholder="1"  value={form.min_travelers} onChange={set('min_travelers')} /></Field>
                  <Field label="Max Pax">                          <input className="aap-input" type="number" min="1" placeholder="20" value={form.max_travelers} onChange={set('max_travelers')} /></Field>
                </div>

                <div className="aap-grid-3">
                  <Field label="Price (₹)"    required><input className="aap-input" type="number" min="0" step="100" placeholder="25000" value={form.price}         onChange={set('price')}         required /></Field>
                  <Field label="Discount (%)" hint="0–90"><input className="aap-input" type="number" min="0" max="90" placeholder="0"    value={form.offer_percent} onChange={set('offer_percent')} /></Field>
                  <Field label="Category">
                    <select className="aap-input" value={form.category} onChange={set('category')}>
                      <option value="">Select…</option>
                      {categories.map((c) => <option key={c.slug || c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </Field>
                </div>

                {/* ── Admin-only row ── */}
                <div className="aap-admin-row">
                  <Field label="Hotel Rating (avg)" icon={Star} hint="Overall star rating shown on card">
                    <input className="aap-input" type="number" min="1" max="5" step="0.5" placeholder="e.g. 4.5" value={form.hotel_rating} onChange={set('hotel_rating')} />
                  </Field>

                  <Field label="Featured Package" hint="Pin to top of listings">
                    <div
                      className={`aap-toggle-wrap${form.featured ? ' active' : ''}`}
                      onClick={setB('featured')}
                    >
                      <div className={`aap-toggle-track${form.featured ? ' on' : ''}`}>
                        <div className="aap-toggle-thumb" />
                      </div>
                      <span className="aap-toggle-label">
                        {form.featured ? '⚡ Featured' : 'Not featured'}
                      </span>
                    </div>
                  </Field>
                </div>
                <div className="aap-homepage-section-slot">
                  <HomepageSectionsSelector value={homepageSections} onChange={setHomepageSections} />
                </div>
              </div>
            </Section>

            {/* ── IMAGES ── */}
            <Section emoji="🖼️" title="Package Images" sub="Current images + upload additional photos">
              <div className="aap-section-note">Accepted: JPG, PNG, GIF, WEBP · Max 25 MB each</div>
              <div className="aap-images-grid">
                {existingImages.map((image, i) => (
                  <div className="img-slot" key={`${image}-${i}`}>
                    <img src={uploadUrl(image)} alt={`Saved package ${i + 1}`} />
                    <button type="button" className="img-del" onClick={() => setExistingImages((prev) => prev.filter((_, idx) => idx !== i))}><X size={12} color="#C62828" /></button>
                    {i === 0 && <div className="aap-cover-badge">COVER</div>}
                    <div className="img-existing-badge">SAVED</div>
                  </div>
                ))}
                {/* New local images */}
                {images.map((img, i) => (
                  <div key={i} className="img-slot">
                    <img src={img.preview} alt="" />
                    <button type="button" className="img-del" onClick={() => removeImage(i)}><X size={12} color="#C62828" /></button>
                    {existingImages.length === 0 && i === 0 ? <div className="aap-cover-badge">COVER</div> : null}
                  </div>
                ))}
                {existingImages.length + images.length < 4 && (
                  <div onClick={() => fileRef.current.click()} className="aap-add-photo-btn">
                    <Upload size={20} color="#C8924A" />
                    <span className="aap-add-photo-label">
                      Add Photo<br />
                      <span className="aap-add-photo-count">
                        {4 - existingImages.length - images.length} left
                      </span>
                    </span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={(e) => addImages(e.target.files)} />
            </Section>

            {/* ── INCLUSIONS & EXCLUSIONS ── */}
            <Section emoji="✅" title="Inclusions & Exclusions" sub="What's included and what guests pay extra for">
              <div className="aap-incl-excl-grid">
                <div>
                  <div className="aap-list-header-green">✅ Included</div>
                  {inclusions.map((item, i) => (
                    <div key={i} className="aap-list-row">
                      <Check size={14} color="#4CAF50" className="aap-list-icon" />
                      <input className="aap-input" style={{ flex: 1 }} type="text"
                        placeholder={['Hotel stay', 'Breakfast', 'Airport transfers', 'Sightseeing'][i] || 'Add item'}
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
                        placeholder={['Flights', 'Travel insurance', 'Personal expenses', 'Tips'][i] || 'Add item'}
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

            {/* ── ITINERARY ── */}
            <Section emoji="📅" title="Day-wise Itinerary" sub="Detailed plan for each day including hotel & meals">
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
                            <Field label="Day Title">
                              <input className="aap-input" type="text" placeholder="e.g. Arrival & Sightseeing"
                                value={day.title} onChange={(e) => updateDay(day.id, 'title', e.target.value)} />
                            </Field>
                            <Field label="Location" icon={MapPin}>
                              <input className="aap-input" type="text" placeholder="e.g. Munnar"
                                value={day.location} onChange={(e) => updateDay(day.id, 'location', e.target.value)} />
                            </Field>
                          </div>
                          <Field label="Description & Activities">
                            <textarea className="aap-input" rows={3}
                              placeholder="Describe the day's activities, sightseeing, experiences…"
                              value={day.description} onChange={(e) => updateDay(day.id, 'description', e.target.value)}
                              style={{ resize: 'vertical' }} />
                          </Field>
                          <Field label="Meal Plan" icon={Utensils}>
                            <select className="aap-input aap-meal-select" value={day.mealPlan} onChange={(e) => updateDay(day.id, 'mealPlan', e.target.value)}>
                              {MEAL_PLANS.map((m) => <option key={m}>{m}</option>)}
                            </select>
                          </Field>
                          <div className="aap-accommodation-box">
                            <div className="aap-accommodation-title">
                              <Hotel size={14} color="#F5A623" /> Accommodation
                            </div>
                            <div className="aap-grid-2">
                              <Field label="Hotel Name">
                                <input className="aap-input" type="text" placeholder="e.g. The Windermere Resort"
                                  value={day.hotelName} onChange={(e) => updateDay(day.id, 'hotelName', e.target.value)} />
                              </Field>
                              <Field label="Category" icon={Star}>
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

            {/* ── ACTIONS ── */}
            <div className="aap-actions">
              <button type="button" onClick={() => navigate('/admin/packages')} className="aap-cancel-btn">Cancel</button>
              <button type="submit" disabled={loading || !slugOk} className="aap-submit-btn">
                {loading ? '⏳ Saving…' : '💾 Save Changes'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
