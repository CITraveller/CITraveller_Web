import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { ImagePlus, Layers, Plus, RefreshCw, Trash2 } from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { categoryService } from "../../services/categoryService";
import { uploadUrl } from "../../utils/imageUrl";
import "../../styles/admin/AdminCategories.css";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";

const PAGE_SIZE = 15;

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const managedCategories = useMemo(
    () => categories.filter((category) => category.managed),
    [categories]
  );

  const visibleCategories = useMemo(
    () => managedCategories.slice(0, visibleCount),
    [managedCategories, visibleCount]
  );
  const hasMore = visibleCount < managedCategories.length;

  const loadMore = useCallback(() => {
    setVisibleCount(prev => prev + PAGE_SIZE);
  }, []);

  const sentinelRef = useInfiniteScroll({ hasMore, loading: false, onLoadMore: loadMore });

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await categoryService.list();
      setCategories(Array.isArray(data) ? data : []);
      setVisibleCount(PAGE_SIZE);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    setImage(file || null);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  const resetForm = () => {
    setName("");
    setImage(null);
    setPreview("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("name", name.trim());
      if (image) formData.append("image", image);
      await categoryService.create(formData);
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete ${category.name}? Packages using this text will remain unchanged.`)) return;

    try {
      await categoryService.remove(category.id);
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to delete category.");
    }
  };

  return (
    <div className="admin-categories-shell">
      <AdminSidebar />
      <main className="admin-categories-main">
        <header className="admin-categories-header">
          <div>
            <h1>Tour Categories</h1>
            <p>Add display categories and upload the image shown on the homepage category cards.</p>
          </div>
          <button type="button" className="admin-icon-button" onClick={loadCategories} title="Refresh">
            <RefreshCw size={18} />
          </button>
        </header>

        {error && <div className="admin-categories-error">{error}</div>}

        <section className="admin-categories-grid">
          <form className="admin-category-form" onSubmit={submit}>
            <div className="admin-form-title">
              <span><Plus size={18} /></span>
              <div>
                <h2>Add Category</h2>
                <p>Example: Luxury, Family, Honeymoon</p>
              </div>
            </div>

            <label>
              Category Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Luxury"
              />
            </label>

            <label>
              Display Image
              <div className="admin-upload-box">
                {preview ? (
                  <img src={preview} alt="Category preview" />
                ) : (
                  <div>
                    <ImagePlus size={26} />
                    <span>Upload image</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleImage} />
              </div>
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add Category"}
            </button>
          </form>

          <section className="admin-category-list-card">
            <div className="admin-list-title">
              <span><Layers size={18} /></span>
              <div>
                <h2>Managed Categories</h2>
                <p>{managedCategories.length} admin-created categories</p>
              </div>
            </div>

            {loading ? (
              <div className="admin-category-empty">Loading categories...</div>
            ) : managedCategories.length === 0 ? (
              <div className="admin-category-empty">No managed categories yet.</div>
            ) : (
              <>
                <div className="admin-category-list">
                  {visibleCategories.map((category) => (
                    <article className="admin-category-row" key={category.id}>
                      <img src={uploadUrl(category.image)} alt={category.name} />
                      <div>
                        <h3>{category.name}</h3>
                        <p>{category.count || 0} packages using this category</p>
                      </div>
                      <button type="button" onClick={() => remove(category)} title="Delete category">
                        <Trash2 size={17} />
                      </button>
                    </article>
                  ))}
                </div>
                <div ref={sentinelRef} style={{ height: "1px" }} />
                {hasMore && (
                  <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px", padding: "8px" }}>
                    Showing {visibleCount} of {managedCategories.length} — scroll for more
                  </p>
                )}
              </>
            )}
          </section>
        </section>
      </main>
    </div>
  );
}
