import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FolderTree,
  Layers,
  PackageSearch,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import Photo from '../components/Photo';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';
import { useAdminData } from '../admin/AdminDataContext';
import { TONE_STYLES, getIcon } from '../admin/iconMap';
import { LEAD_CATEGORY_MAP } from '../admin/defaultData';
import { leads } from '../data/leads';
import type { Category } from '../admin/types';

export default function Categories() {
  const { categories, products, leadMeta } = useAdminData();
  const { lang, tx } = useI18n();
  const { openRfq } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const catParam = searchParams.get('cat') || 'all';
  const subParam = searchParams.get('sub') || 'all';
  const selected = categories.find((c) => c.id === catParam) || null;
  const mode: 'overview' | 'detail' = selected ? 'detail' : 'overview';

  useEffect(() => {
    document.title = tx('All Product Categories | ShopP2P', 'หมวดหมู่สินค้าทั้งหมด | ShopP2P');
  }, [lang, tx]);

  const activeSub = selected?.subcategories.some((s) => s.id === subParam) ? subParam : 'all';

  const nameOf = (c: Category) => (lang === 'th' ? c.nameTh : c.nameEn);
  const descOf = (c: Category) => (lang === 'th' ? c.descriptionTh || c.descriptionEn : c.descriptionEn || c.descriptionTh);
  const subName = (c: Category | undefined, subId: string) => {
    const sub = c?.subcategories.find((s) => s.id === subId);
    return sub ? (lang === 'th' ? sub.nameTh : sub.nameEn) : '';
  };
  const productName = (p: { nameTh: string; nameEn: string }) => (lang === 'th' ? p.nameTh : p.nameEn);

  const visibleLeads = useMemo(() => leads.filter((l) => !leadMeta[l.id]?.hidden), [leadMeta]);
  const leadCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    visibleLeads.forEach((l) => {
      const cid = LEAD_CATEGORY_MAP[l.category] || l.category;
      map[cid] = (map[cid] || 0) + 1;
    });
    return map;
  }, [visibleLeads]);

  const productCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.categoryId] = (map[p.categoryId] || 0) + 1;
    });
    return map;
  }, [products]);

  const totalSubs = categories.reduce((n, c) => n + c.subcategories.length, 0);
  const q = query.trim().toLowerCase();

  const matchedCategories = useMemo(() => {
    if (!q) return categories.filter((c) => c.showInNav);
    return categories.filter((c) => {
      const own = `${c.nameTh} ${c.nameEn} ${c.descriptionTh} ${c.descriptionEn}`.toLowerCase();
      const subs = c.subcategories.map((s) => `${s.nameTh} ${s.nameEn}`).join(' ').toLowerCase();
      const prods = products
        .filter((p) => p.categoryId === c.id)
        .map((p) => `${p.nameTh} ${p.nameEn}`)
        .join(' ')
        .toLowerCase();
      return own.includes(q) || subs.includes(q) || prods.includes(q);
    });
  }, [categories, products, q]);

  const detailProducts = useMemo(() => {
    if (!selected) return [];
    return products
      .filter((p) => p.categoryId === selected.id)
      .filter((p) => activeSub === 'all' || p.subcategoryId === activeSub)
      .filter((p) => {
        if (!q) return true;
        const sub = selected.subcategories.find((s) => s.id === p.subcategoryId);
        return `${p.nameTh} ${p.nameEn} ${sub?.nameTh || ''} ${sub?.nameEn || ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, selected, activeSub, q]);

  const selectCategory = (catId: string | null, subId?: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    if (!catId) next.delete('cat');
    else next.set('cat', catId);
    if (subId) next.set('sub', subId);
    else next.delete('sub');
    setSearchParams(next, { replace: true });
    setQuery('');
    window.setTimeout(() => document.getElementById('category-directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const openCategoryRfq = (c: Category, subId?: string) => {
    const sub = subId && subId !== 'all' ? c.subcategories.find((s) => s.id === subId) : undefined;
    openRfq({
      product: sub ? `${subName(c, sub.id)} — ${nameOf(c)}` : nameOf(c),
      category: 'Other',
      note: tx(
        `I am looking for suppliers in the “${sub ? subName(c, sub.id) : nameOf(c)}” category. Please send suitable manufacturer recommendations and quotations.`,
        `ต้องการค้นหาซัพพลายเออร์ในหมวด “${sub ? subName(c, sub.id) : nameOf(c)}” — กรุณาแนะนำผู้ผลิตที่เหมาะสมและใบเสนอราคา`,
      ),
    });
  };

  return (
    <main className="categories-page">
      <section className="page-hero page-hero--categories">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{tx('Home', 'หน้าแรก')}</Link>
            <span>/</span>
            <span>{tx('All Categories', 'หมวดหมู่ทั้งหมด')}</span>
          </nav>
          <div className="page-hero__copy cat-hero__copy">
            <span className="eyebrow eyebrow--light">
              <FolderTree size={14} /> {tx('Product taxonomy · browse by category and subcategory', 'โครงสร้างสินค้า · เลือกดูตามหมวดหมู่และหมวดย่อย')}
            </span>
            <h1>
              {tx('All Product Categories', 'หมวดหมู่สินค้าทั้งหมด')}
              <small>
                {tx(
                  `${categories.length} main categories · ${totalSubs} subcategories · ${products.length} products, organised for faster sourcing`,
                  `${categories.length} หมวดหลัก · ${totalSubs} หมวดย่อย · ${products.length} สินค้า จัดกลุ่มให้ค้นหาและขอใบเสนอราคาได้เร็วขึ้น`,
                )}
              </small>
            </h1>
            <p>
              {tx(
                'Drill down from a broad category to the exact subcategory, then request quotations or matching suppliers in one click. Categories and subcategories are managed dynamically from the admin console.',
                'เจาะลึกจากหมวดใหญ่ลงไปถึงหมวดย่อยที่ต้องการ แล้วสร้างคำขอซื้อหรือค้นหาซัพพลายเออร์ได้ในคลิกเดียว — หมวดหมู่และหมวดย่อยทั้งหมดจัดการได้จากระบบหลังบ้าน',
              )}
            </p>
            <div className="cat-hero__search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mode === 'detail' && selected
                    ? tx(`Search in ${nameOf(selected)}…`, `ค้นหาในหมวด ${nameOf(selected)}…`)
                    : tx('Search categories, subcategories or products…', 'ค้นหาหมวดหมู่ หมวดย่อย หรือชื่อสินค้า…')
                }
                aria-label={tx('Search categories and products', 'ค้นหาหมวดหมู่และสินค้า')}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label={tx('Clear search', 'ล้างการค้นหา')}>
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="page-hero__meta">
              <span><Layers size={14} /> {tx(`${totalSubs} subcategories`, `${totalSubs} หมวดย่อย`)}</span>
              <span><PackageSearch size={14} /> {tx(`${products.length} products`, `${products.length} สินค้า`)}</span>
              <span><Sparkles size={14} /> {tx('Admin-editable taxonomy', 'แก้ไขโครงสร้างได้จากหลังบ้าน')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section cat-directory" id="category-directory">
        <div className="container cat-directory__layout">
          <aside className="cat-sidebar" aria-label={tx('Category navigation', 'เมนูหมวดหมู่')}>
            <button
              type="button"
              className={`cat-sidebar__all ${mode === 'overview' ? 'is-active' : ''}`}
              onClick={() => selectCategory(null)}
            >
              <FolderTree size={17} />
              <span>{tx('All categories', 'ภาพรวมทุกหมวด')}</span>
              <em>{categories.length}</em>
            </button>
            <div className="cat-sidebar__list">
              {categories.map((c) => {
                const Icon = getIcon(c.icon);
                const active = selected?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`cat-sidebar__item ${active ? 'is-active' : ''}`}
                    onClick={() => selectCategory(c.id)}
                  >
                    <span className={`cat-sidebar__icon tone-${c.tone}`}>
                      <Icon size={16} />
                    </span>
                    <span className="cat-sidebar__text">
                      <strong>{nameOf(c)}</strong>
                      <small>{c.subcategories.length} {tx('subcategories', 'หมวดย่อย')} · {productCountByCategory[c.id] || 0} {tx('products', 'สินค้า')}</small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="cat-directory__main">
            {mode === 'overview' ? (
              <>
                <div className="section-head section-head--inline">
                  <div>
                    <span className="eyebrow eyebrow--red"><FolderTree size={14} /> {tx('Category overview', 'ภาพรวมหมวดหมู่')}</span>
                    <h2>{q ? tx(`Search results for “${query}”`, `ผลการค้นหาสำหรับ “${query}”`) : tx('Choose a category to see its subcategories and products', 'เลือกหมวดหมู่เพื่อดูหมวดย่อยและสินค้าภายใน')}</h2>
                    <p>{tx('Each card shows the number of subcategories, products and active buyer leads linked to that category.', 'การ์ดแต่ละใบแสดงจำนวนหมวดย่อย สินค้า และประกาศซื้อที่เชื่อมกับหมวดนั้น')}</p>
                  </div>
                  <span className="cat-count-badge">{matchedCategories.length} / {categories.length} {tx('categories', 'หมวด')}</span>
                </div>

                {matchedCategories.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state__icon"><Search size={28} /></div>
                    <h3>{tx(`No categories match “${query}”`, `ไม่พบหมวดหมู่ที่ตรงกับ “${query}”`)}</h3>
                    <p>{tx('Try a broader keyword such as packaging, solar, machinery or furniture.', 'ลองใช้คำที่กว้างขึ้น เช่น packaging, solar, machinery หรือ furniture')}</p>
                    <div><button type="button" className="btn btn--primary" onClick={() => setQuery('')}>{tx('Clear search', 'ล้างการค้นหา')}</button></div>
                  </div>
                ) : (
                  <div className="cat-card-grid">
                    {matchedCategories.map((c) => {
                      const Icon = getIcon(c.icon);
                      const leadCount = leadCountByCategory[c.id] || 0;
                      const count = productCountByCategory[c.id] || 0;
                      return (
                        <article key={c.id} className="cat-card">
                          <button type="button" className="cat-card__main" onClick={() => selectCategory(c.id)}>
                            <div className="cat-card__top">
                              <span className={`cat-card__icon tone-${c.tone}`}><Icon size={24} /></span>
                              <span className="cat-card__counts">
                                <em>{c.subcategories.length} {tx('subs', 'หมวดย่อย')}</em>
                                <em>{count} {tx('products', 'สินค้า')}</em>
                              </span>
                            </div>
                            <h3>{nameOf(c)}</h3>
                            {lang === 'th' && <small className="cat-card__alt">{c.nameEn}</small>}
                            <p>{descOf(c)}</p>
                            <div className="cat-card__subs">
                              {c.subcategories.slice(0, 5).map((s) => (
                                <span key={s.id}>{lang === 'th' ? s.nameTh : s.nameEn}</span>
                              ))}
                              {c.subcategories.length > 5 && (
                                <span className="cat-card__more">+{c.subcategories.length - 5} {tx('more', 'เพิ่มเติม')}</span>
                              )}
                            </div>
                          </button>
                          <div className="cat-card__foot">
                            <span>
                              {leadCount > 0
                                ? tx(`${leadCount} buyer lead${leadCount > 1 ? 's' : ''} linked`, `มีประกาศซื้อเชื่อมอยู่ ${leadCount} รายการ`)
                                : tx('No buyer leads yet', 'ยังไม่มีประกาศซื้อในหมวดนี้')}
                            </span>
                            <button type="button" onClick={() => selectCategory(c.id)}>
                              {tx('Explore', 'ดูหมวดย่อย')} <ArrowRight size={14} />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              selected && (
                <>
                  <button type="button" className="cat-back-btn" onClick={() => selectCategory(null)}>
                    <ArrowLeft size={15} /> {tx('All categories', 'กลับไปภาพรวมทุกหมวด')}
                  </button>

                  <article className="cat-detail">
                    <header className={`cat-detail__head tone-${selected.tone}`} style={{ ['--tone-bg' as string]: (TONE_STYLES[selected.tone] || TONE_STYLES.lavender).bg, ['--tone-fg' as string]: (TONE_STYLES[selected.tone] || TONE_STYLES.lavender).fg }}>
                      <span className="cat-detail__icon">
                        {(() => {
                          const Icon = getIcon(selected.icon);
                          return <Icon size={32} />;
                        })()}
                      </span>
                      <div className="cat-detail__copy">
                        <span className="eyebrow">{lang === 'th' ? selected.nameEn : tx('Product category', 'หมวดหมู่สินค้า')}</span>
                        <h2>{nameOf(selected)}</h2>
                        <p>{descOf(selected)}</p>
                        <div className="cat-detail__stats">
                          <span><Layers size={14} /> {selected.subcategories.length} {tx('subcategories', 'หมวดย่อย')}</span>
                          <span><PackageSearch size={14} /> {productCountByCategory[selected.id] || 0} {tx('products', 'สินค้า')}</span>
                          <span><Target size={14} /> {leadCountByCategory[selected.id] || 0} {tx('buyer leads', 'ประกาศซื้อ')}</span>
                        </div>
                      </div>
                      <div className="cat-detail__actions">
                        <button type="button" className="btn btn--primary" onClick={() => openCategoryRfq(selected, activeSub)}>
                          <Sparkles size={16} /> {tx('Request an RFQ', 'สร้างคำขอซื้อในหมวดนี้')}
                        </button>
                        <Link to={`/suppliers?q=${encodeURIComponent(nameOf(selected))}`} className="btn btn--ghost">
                          {tx('Find suppliers', 'ค้นหาซัพพลายเออร์')} <ArrowRight size={15} />
                        </Link>
                        {(leadCountByCategory[selected.id] || 0) > 0 && (
                          <Link to={`/buyer-leads?category=${selected.id}`} className="btn btn--ghost">
                            {tx(`View ${leadCountByCategory[selected.id]} buyer leads`, `ดูประกาศซื้อ ${leadCountByCategory[selected.id]} รายการ`)} <ArrowRight size={15} />
                          </Link>
                        )}
                      </div>
                    </header>

                    <div className="cat-sub-panel">
                      <div className="cat-sub-panel__head">
                        <h3><Layers size={17} /> {tx('Subcategories', 'หมวดย่อย')}</h3>
                        <span>{tx('Choose a subcategory to filter products', 'เลือกหมวดย่อยเพื่อกรองสินค้า')}</span>
                      </div>
                      <div className="cat-sub-chips">
                        <button type="button" className={`cat-sub-chip ${activeSub === 'all' ? 'is-active' : ''}`} onClick={() => selectCategory(selected.id)}>
                          {tx('All', 'ทั้งหมด')} <em>{productCountByCategory[selected.id] || 0}</em>
                        </button>
                        {selected.subcategories.map((s) => {
                          const SubIcon = getIcon(s.icon);
                          const count = products.filter((p) => p.categoryId === selected.id && p.subcategoryId === s.id).length;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              className={`cat-sub-chip ${activeSub === s.id ? 'is-active' : ''}`}
                              onClick={() => selectCategory(selected.id, s.id)}
                            >
                              <SubIcon size={14} /> {lang === 'th' ? s.nameTh : s.nameEn} <em>{count}</em>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="cat-products-head">
                      <div>
                        <h3>
                          {activeSub === 'all' ? tx('All products in this category', 'สินค้าทั้งหมดในหมวดนี้') : subName(selected, activeSub)}
                        </h3>
                        <p>
                          {tx(
                            `${detailProducts.length} product${detailProducts.length === 1 ? '' : 's'} shown${activeSub === 'all' ? '' : ' in this subcategory'}`,
                            `แสดง ${detailProducts.length} รายการ${activeSub === 'all' ? '' : ' ในหมวดย่อยนี้'}`
                          )}
                        </p>
                      </div>
                      {activeSub !== 'all' && (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openCategoryRfq(selected, activeSub)}>
                          <Sparkles size={15} /> {tx('RFQ for this subcategory', 'ขอใบเสนอราคาหมวดย่อยนี้')}
                        </button>
                      )}
                    </div>

                    {detailProducts.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-state__icon"><PackageSearch size={28} /></div>
                        <h3>{tx('No products match this filter yet', 'ยังไม่มีสินค้าที่ตรงกับตัวกรองนี้')}</h3>
                        <p>
                          {q
                            ? tx(`No product in this category matches “${query}”.`, `ไม่พบสินค้าในหมวดนี้ที่ตรงกับ “${query}”`)
                            : tx('This subcategory has no products listed yet. You can still send an RFQ and we will source it for you.', 'หมวดย่อยนี้ยังไม่มีสินค้าในแคตตาล็อก แต่คุณส่งคำขอซื้อให้เราจัดหาได้ทันที')}
                        </p>
                        <div>
                          {q && <button type="button" className="btn btn--ghost" onClick={() => setQuery('')}>{tx('Clear search', 'ล้างการค้นหา')}</button>}
                          <button type="button" className="btn btn--primary" onClick={() => openCategoryRfq(selected, activeSub)}>
                            <Sparkles size={16} /> {tx('Request an RFQ', 'สร้างคำขอซื้อ')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="cat-product-grid">
                        {detailProducts.map((p) => (
                          <article key={p.id} className="cat-product-card">
                            <Link
                              to={`/product/${encodeURIComponent(p.id)}`}
                              className="cat-product-card__media"
                              aria-label={`${tx('View details for', 'ดูรายละเอียด')} ${productName(p)}`}
                            >
                              <Photo src={p.image} alt={productName(p)} icon={getIcon(p.icon)} />
                              {p.featured && <span className="cat-product-card__badge"><Sparkles size={12} /> {tx('Featured', 'แนะนำ')}</span>}
                            </Link>
                            <div className="cat-product-card__body">
                              <small>{subName(selected, p.subcategoryId)}</small>
                              <h4>
                                <Link to={`/product/${encodeURIComponent(p.id)}`}>{productName(p)}</Link>
                              </h4>
                              <div className="cat-product-card__actions">
                                <Link to={`/product/${encodeURIComponent(p.id)}`} className="cat-product-card__detail">
                                  {tx('View details', 'ดูรายละเอียด')} <ArrowRight size={14} />
                                </Link>
                                <button type="button" onClick={() => openCategoryRfq(selected, p.subcategoryId)}>
                                  {tx('Request quotation', 'ขอใบเสนอราคา')}
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}

                    <div className="cat-related-leads">
                      {(leadCountByCategory[selected.id] || 0) > 0 ? (
                        <>
                          <div>
                            <span className="eyebrow eyebrow--red"><Target size={14} /> {tx('Related buyer demand', 'ความต้องการซื้อที่เกี่ยวข้อง')}</span>
                            <h3>{tx(`${leadCountByCategory[selected.id]} live buying request(s) in ${nameOf(selected)}`, `มีประกาศซื้อในหมวด ${nameOf(selected)} อยู่ ${leadCountByCategory[selected.id]} รายการ`)}</h3>
                          </div>
                          <Link to={`/buyer-leads?category=${selected.id}`} className="btn btn--ghost">
                            {tx('Open Buyer Leads', 'ดูประกาศซื้อในหมวดนี้')} <ArrowRight size={15} />
                          </Link>
                        </>
                      ) : (
                        <>
                          <div>
                            <span className="eyebrow eyebrow--red"><Target size={14} /> {tx('Buyer demand', 'ความต้องการซื้อ')}</span>
                            <h3>{tx('No public buyer leads in this category yet', 'ยังไม่มีประกาศซื้อสาธารณะในหมวดนี้')}</h3>
                            <p>{tx('Send an RFQ describing what you need and we will match manufacturers for you.', 'ส่งคำขอซื้อที่ระบุความต้องการของคุณ แล้วเราจะช่วยจับคู่ผู้ผลิตให้')}</p>
                          </div>
                          <button type="button" className="btn btn--primary" onClick={() => openCategoryRfq(selected, activeSub)}>
                            <Sparkles size={15} /> {tx('Request an RFQ', 'สร้างคำขอซื้อ')}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                </>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
