// Wix Client for Kanova Life Course Booking Portal
const WIX_CONFIG = {
  clientId: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WIX_CLIENT_ID) || '0e26fa75-841f-440d-8472-c6cec7ef4ec5',
  siteId: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WIX_SITE_ID) || 'e8d91b1e-743d-465b-852d-c4b3a038efcc',
  apiBase: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WIX_API_BASE) || 'https://www.wixapis.com'
};

// Mapping of Course IDs / Slugs / Aliases to Wix Stores Catalog V3 DIGITAL Product IDs
const COURSE_STORE_PRODUCT_MAP = {
  // 1. Intermediate First Aid Courses
  'c-ifa-blended': '6be1c9da-91b0-4ba2-9a89-59609aa63ae9',
  'intermediate-first-aid-cpr-aed-level-c-blended': '6be1c9da-91b0-4ba2-9a89-59609aa63ae9',
  'c2': '6be1c9da-91b0-4ba2-9a89-59609aa63ae9',

  'c-ifa-recert': 'df6862f9-5434-43df-9c48-c0f425c08043',
  'intermediate-first-aid-cpr-aed-level-c-recertification': 'df6862f9-5434-43df-9c48-c0f425c08043',
  'c1': 'df6862f9-5434-43df-9c48-c0f425c08043',

  'c-ifa-2day': '3365029a-c4ad-4220-8c8e-7fd07a1e2a35',
  'intermediate-first-aid-cpr-aed-level-c-2-day': '3365029a-c4ad-4220-8c8e-7fd07a1e2a35',
  'c3': '3365029a-c4ad-4220-8c8e-7fd07a1e2a35',

  // 2. Basic First Aid Courses
  'c-bfa-blended': '47c48237-a30b-4a37-8909-22aec9916ec0',
  'basic-first-aid-cpr-aed-level-c-blended': '47c48237-a30b-4a37-8909-22aec9916ec0',
  'c5': '47c48237-a30b-4a37-8909-22aec9916ec0',

  'c-bfa-1day': '389351e8-2954-4226-9143-94942320b20f',
  'basic-first-aid-cpr-aed-level-c-1-day': '389351e8-2954-4226-9143-94942320b20f',
  'c4': '389351e8-2954-4226-9143-94942320b20f',

  // 3. CPR Courses
  'c-cpr-blended': '62691113-0dcc-448c-a261-841f226386d0',
  'cpr-aed-level-c-blended': '62691113-0dcc-448c-a261-841f226386d0',

  'c-cpr-recert': '32857216-7a63-43fa-b941-ce4bd6f2f59f',
  'cpr-aed-level-c-recertification': '32857216-7a63-43fa-b941-ce4bd6f2f59f',

  // 4. Basic Life Support (BLS)
  'c-bls-hcp': '3f444b65-e07a-4303-a295-e3c135509f6a',
  'basic-life-support-cpr-hcp': '3f444b65-e07a-4303-a295-e3c135509f6a',

  'c-bls-recert': '5fc1c852-e1ef-4bcc-a1c1-08afc3c9c7b9',
  'basic-life-support-cpr-hcp-recertification': '5fc1c852-e1ef-4bcc-a1c1-08afc3c9c7b9',

  // 5. Marine First Aid Courses
  'c-marine-2day': '13372e00-74a7-4b09-b12c-1e988acb0cef',
  'marine-basic-first-aid-cpr-aed-level-c-2-day': '13372e00-74a7-4b09-b12c-1e988acb0cef',
  'c7': '13372e00-74a7-4b09-b12c-1e988acb0cef',

  // 6. Mask Fit Testing
  'c-mask-n95': 'dbef3360-c4e0-42f5-99c3-6ad2ba11567a',
  'n95-mask-fit-testing-qualitative': 'dbef3360-c4e0-42f5-99c3-6ad2ba11567a',

  'c-mask-halfface': '66d8ef7f-5d0c-427b-90ce-3aace4f38280',
  'half-face-respirator-fit-testing-qualitative': '66d8ef7f-5d0c-427b-90ce-3aace4f38280',

  'c-mask-fullface': '67302202-bf54-4f93-9123-606666edec26',
  'full-face-respirator-fit-testing-qualitative': '67302202-bf54-4f93-9123-606666edec26',

  // 7. Child Care First Aid
  'c-childcare-2day': 'caa976b9-bd55-449f-a9f0-3d3cb2c51fe0',
  'standard-child-care-first-aid-cpr-aed-level-b-2-day': 'caa976b9-bd55-449f-a9f0-3d3cb2c51fe0',
  'c6': 'caa976b9-bd55-449f-a9f0-3d3cb2c51fe0'
};

class WixClient {
  constructor() {
    this.token = null;
  }

  async getToken() {
    const now = Date.now();
    const cached = sessionStorage.getItem('wix_access_token');
    const cachedExp = parseInt(sessionStorage.getItem('wix_token_exp') || '0', 10);
    if (cached && cachedExp > now + 60000) {
      this.token = cached;
      return cached;
    }

    try {
      const res = await fetch(`${WIX_CONFIG.apiBase}/oauth2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: WIX_CONFIG.clientId,
          grantType: 'anonymous'
        })
      });
      const data = await res.json();
      if (data.access_token) {
        this.token = data.access_token;
        const expiresAt = now + ((data.expires_in || 14400) * 1000);
        sessionStorage.setItem('wix_access_token', this.token);
        sessionStorage.setItem('wix_token_exp', expiresAt.toString());
        return this.token;
      }
      throw new Error('Failed to get Wix token');
    } catch (e) {
      console.warn('Wix OAuth token fetch failed, using fallback', e);
      return this.token || 'anonymous';
    }
  }

  async fetchApi(endpoint, options = {}) {
    const token = await this.getToken();
    const authHeader = (token && token.startsWith('Bearer ')) || token === 'anonymous' ? token : `Bearer ${token}`;
    const headers = {
      'Authorization': authHeader,
      'Content-Type': 'application/json',
      'wix-site-id': WIX_CONFIG.siteId,
      ...(options.headers || {})
    };
    return fetch(`${WIX_CONFIG.apiBase}${endpoint}`, {
      ...options,
      headers
    });
  }

  resolveImageUrl(img, fallback = 'https://static.wixstatic.com/media/81bfa3_d1fc6328dd324165ae51ca91c020adbd~mv2.png') {
    if (!img) return fallback;
    if (typeof img === 'string') {
      if (img.startsWith('http://') || img.startsWith('https://')) return img;
      if (img.startsWith('wix:image://v1/')) {
        const parts = img.replace('wix:image://v1/', '').split('/');
        const fileId = parts[0];
        return `https://static.wixstatic.com/media/${fileId}`;
      }
      if (img.startsWith('/')) return img;
    }
    if (typeof img === 'object' && img.url) return img.url;
    return fallback;
  }

  // --- STORE PRODUCTS LIVE PRICING, NAME & IMAGE ---
  async getStoreProductsPriceMap() {
    const byId = {};
    const byName = {};
    const productsById = {};
    const productsByName = {};
    try {
      const res = await this.fetchApi('/stores/v3/products/query', {
        method: 'POST',
        body: JSON.stringify({
          query: { cursorPaging: { limit: 100 } },
          fields: ['MEDIA_ITEMS_INFO']
        })
      });
      if (res.ok) {
        const data = await res.json();
        (data.products || []).forEach(p => {
          const rawAmount = p?.actualPriceRange?.minValue?.amount ?? p?.variantsInfo?.variants?.[0]?.price?.actualPrice?.amount;
          const amount = Number(rawAmount);
          const hasPrice = Number.isFinite(amount);
          const storeName = (p?.name || '').trim();
          const rawMedia =
            p?.media?.main?.image ||
            p?.media?.main?.url ||
            p?.media?.itemsInfo?.items?.[0]?.image ||
            p?.media?.itemsInfo?.items?.[0]?.url ||
            '';
          const storeImageUrl = rawMedia ? this.resolveImageUrl(rawMedia, '') : '';
          const entry = {
            price: hasPrice ? amount : undefined,
            name: storeName || undefined,
            imageUrl: storeImageUrl || undefined
          };
          if (p.id) {
            if (hasPrice) byId[p.id] = amount;
            productsById[p.id] = entry;
          }
          if (storeName) {
            const key = storeName.toLowerCase();
            if (hasPrice) byName[key] = amount;
            productsByName[key] = entry;
          }
        });
      }
    } catch (e) {
      console.warn('Error fetching live Store product prices:', e);
    }
    return { byId, byName, productsById, productsByName };
  }

  // --- COURSES ---
  async getCourses() {
    try {
      const [res, priceMap] = await Promise.all([
        this.fetchApi('/wix-data/v2/items/query', {
          method: 'POST',
          body: JSON.stringify({
            dataCollectionId: 'Courses',
            query: {
              paging: { limit: 100 }
            }
          })
        }),
        this.getStoreProductsPriceMap()
      ]);
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          return data.dataItems.map(item => {
            const d = item.data || {};
            const rawImg = d.imageUrl || d.image;
            const rawTitle = d.title || d.name || '';
            const storeId = this.resolveStoreProductId({ id: item.id, slug: d.slug, title: rawTitle });
            const storeProduct =
              (storeId && priceMap.productsById?.[storeId]) ||
              (rawTitle && priceMap.productsByName?.[rawTitle.trim().toLowerCase()]) ||
              null;
            const liveStorePrice =
              (storeId && priceMap.byId[storeId] !== undefined) ? priceMap.byId[storeId]
              : (rawTitle && priceMap.byName[rawTitle.trim().toLowerCase()] !== undefined) ? priceMap.byName[rawTitle.trim().toLowerCase()]
              : d.price;
            const syncedTitle = storeProduct?.name || rawTitle;
            const fallbackCmsImage = this.resolveImageUrl(rawImg, 'https://static.wixstatic.com/media/81bfa3_d1fc6328dd324165ae51ca91c020adbd~mv2.png');
            const syncedImageUrl = storeProduct?.imageUrl || fallbackCmsImage;
            const isRecert = (syncedTitle.toLowerCase().includes('recert')) ||
                             ((item.id || '').toLowerCase().includes('recert'));
            const isBlended = (syncedTitle.toLowerCase().includes('blended')) ||
                              ((d.format || '').toLowerCase().includes('blended')) ||
                              ((item.id || '').toLowerCase().includes('blended'));
            const defaultPrereq = isRecert
              ? 'Must hold a current, unexpired Canadian Red Cross certification on the date of training.'
              : 'None.';
            const defaultOnlineHours = d.onlineHours || (isBlended
              ? (syncedTitle.toLowerCase().includes('cpr') && !syncedTitle.toLowerCase().includes('first aid') ? '2-4 hours' : '4-8 hours')
              : '0 hours (In-Person Only)');
            const defaultInPersonHours = d.inPersonHours || (d.duration || (isBlended ? '8 hours (In-Class)' : 'Full Day'));
            return {
              id: item.id,
              _id: item.id,
              ...d,
              title: syncedTitle,
              name: syncedTitle,
              price: liveStorePrice,
              storeProductId: storeId || d.storeProductId,
              storeSyncedName: Boolean(storeProduct?.name),
              storeSyncedImage: Boolean(storeProduct?.imageUrl),
              onlineHours: defaultOnlineHours,
              inPersonHours: defaultInPersonHours,
              prerequisites: d.prerequisites || defaultPrereq,
              image: d.image,
              imageUrl: syncedImageUrl
            };
          });
        }
      }
      return this.getDefaultCourses();
    } catch (e) {
      console.warn('Error fetching courses from Wix CMS, using default catalog:', e);
      return this.getDefaultCourses();
    }
  }

  async addCourse(courseData) {
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'Courses',
        dataItem: { data: courseData }
      })
    });
    const result = await res.json();
    return result.dataItem;
  }

  async updateCourse(id, courseData) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        dataCollectionId: 'Courses',
        dataItem: { data: courseData }
      })
    });
    return res.json();
  }

  async saveCourse(course) {
    const isUpdate = Boolean(course?.id && !String(course.id).startsWith('c-'));
    const cleanData = {
      title: (course.title || course.name || '').trim(),
      slug: (course.slug || '').trim(),
      badge: (course.badge || '').trim(),
      categoryId: (course.categoryId || '').trim(),
      category: (course.category || '').trim(),
      categoryNote: (course.categoryNote || '').trim(),
      isComingSoon: Boolean(course.isComingSoon),
      imageUrl: (course.imageUrl || '').trim(),
      description: (course.description || '').trim(),
      duration: (course.duration || '').trim(),
      format: (course.format || '').trim(),
      certification: (course.certification || '').trim(),
      prerequisites: (course.prerequisites || '').trim(),
      price: Number(course.price) || 0,
      ...(course.image ? { image: course.image } : {}),
      ...(course.locations ? { locations: course.locations } : {}),
      ...(course.availableDates ? { availableDates: course.availableDates } : {}),
      ...(course.highlights ? { highlights: course.highlights } : {}),
      ...(course.curriculum ? { curriculum: course.curriculum } : {}),
      ...(course.level ? { level: course.level } : {})
    };
    const endpoint = isUpdate ? `/wix-data/v2/items/${course.id}` : '/wix-data/v2/items';
    const method = isUpdate ? 'PUT' : 'POST';
    const res = await this.fetchMemberApi(endpoint, {
      method,
      body: JSON.stringify({
        dataCollectionId: 'Courses',
        dataItem: {
          ...(isUpdate ? { id: course.id } : {}),
          data: cleanData
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Failed to save course.');
    return data?.dataItem;
  }

  async deleteCourse(id) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}?dataCollectionId=Courses`, {
      method: 'DELETE'
    });
    return res.status === 200;
  }

  // --- COUPONS ---
  async getCoupons() {
    const defaultCoupons = [
      { id: 'c-kanova15', code: 'KANOVA15', discountType: 'PERCENT', discountValue: 10, active: true, description: '10% off any course booking' },
      { id: 'c-save25', code: 'SAVE25', discountType: 'FIXED', discountValue: 25, minAmount: 100, active: true, description: '$25 off certification courses' }
    ];
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'Coupons',
          query: { paging: { limit: 50 } }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (data.dataItems && Array.isArray(data.dataItems) && data.dataItems.length > 0) {
        return data.dataItems.map(item => ({
          id: item.id,
          ...item.data
        }));
      }
      return defaultCoupons;
    } catch (e) {
      console.error('Error fetching coupons:', e);
      return defaultCoupons;
    }
  }

  async addCoupon(couponData) {
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'Coupons',
        dataItem: { data: couponData }
      })
    });
    return res.json();
  }

  async deleteCoupon(id) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}?dataCollectionId=Coupons`, {
      method: 'DELETE'
    });
    return res.status === 200;
  }

  async updateCoupon(id, couponData) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        dataCollectionId: 'Coupons',
        dataItem: { id, data: couponData }
      })
    });
    return res.json();
  }

  resolveStoreProductId(courseOrId) {
    if (!courseOrId) return '6be1c9da-91b0-4ba2-9a89-59609aa63ae9';
    if (typeof courseOrId === 'string') {
      const clean = courseOrId.trim().toLowerCase();
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseOrId.trim())) {
        return courseOrId.trim();
      }
      if (COURSE_STORE_PRODUCT_MAP[clean]) return COURSE_STORE_PRODUCT_MAP[clean];
      if (COURSE_STORE_PRODUCT_MAP[courseOrId]) return COURSE_STORE_PRODUCT_MAP[courseOrId];
      for (const [k, v] of Object.entries(COURSE_STORE_PRODUCT_MAP)) {
        if (clean.includes(k) || k.includes(clean)) return v;
      }
      return '6be1c9da-91b0-4ba2-9a89-59609aa63ae9';
    }

    const id = (courseOrId.id || courseOrId._id || '').toLowerCase();
    const slug = (courseOrId.slug || '').toLowerCase();
    const aliasId = (courseOrId.aliasId || '').toLowerCase();
    const title = (courseOrId.title || courseOrId.name || '').toLowerCase();

    if (id && COURSE_STORE_PRODUCT_MAP[id]) return COURSE_STORE_PRODUCT_MAP[id];
    if (slug && COURSE_STORE_PRODUCT_MAP[slug]) return COURSE_STORE_PRODUCT_MAP[slug];
    if (aliasId && COURSE_STORE_PRODUCT_MAP[aliasId]) return COURSE_STORE_PRODUCT_MAP[aliasId];

    for (const [k, v] of Object.entries(COURSE_STORE_PRODUCT_MAP)) {
      if (k === id || k === slug || (title && (title.includes(k) || k.includes(title)))) {
        return v;
      }
    }
    return '6be1c9da-91b0-4ba2-9a89-59609aa63ae9';
  }

  async validateCoupon(code, coursePrice = 0, course = null) {
    if (!code || !code.trim()) {
      return { valid: false, message: 'Please enter a coupon code' };
    }
    const cleanCode = code.trim().toUpperCase();
    const storeProductId = this.resolveStoreProductId(course);

    try {
      // 1. Create a live visitor-owned cart referencing the Wix Stores Catalog V3 item
      const cartRes = await this.fetchApi('/ecom/v2/carts', {
        method: 'POST',
        body: JSON.stringify({
          catalogItems: [
            {
              catalogReference: {
                appId: '215238eb-22a5-4c36-9e7b-e7c08025e04e', // Wix Stores Catalog
                catalogItemId: storeProductId
              },
              quantity: 1
            }
          ]
        })
      });
      const cartData = await cartRes.json().catch(() => ({}));
      if (!cartRes.ok || !cartData?.cart?.id) {
        throw new Error(cartData?.message || 'Failed to initialize cart for coupon validation');
      }

      const cartId = cartData.cart.id;

      // 2. Validate dynamically against Wix Discounts & Coupons engine
      const couponRes = await this.fetchApi(`/ecom/v2/carts/${cartId}/add-coupon`, {
        method: 'POST',
        body: JSON.stringify({
          coupon: { code: cleanCode }
        })
      });
      const couponData = await couponRes.json().catch(() => ({}));

      if (!couponRes.ok || !couponData?.cart) {
        const errMsg = couponData?.details?.applicationError?.description || couponData?.message || `Invalid coupon code: "${cleanCode}"`;
        return {
          valid: false,
          code: cleanCode,
          message: errMsg
        };
      }

      // 3. Extract exact discount calculations returned directly from Wix eCommerce backend
      const updatedCart = couponData.cart;
      let discountAmount = 0;
      let couponName = cleanCode;

      if (updatedCart.tcAppliedDiscounts && updatedCart.tcAppliedDiscounts.length > 0) {
        const applied = updatedCart.tcAppliedDiscounts[0];
        if (applied.coupon?.amount?.amount) {
          discountAmount = parseFloat(applied.coupon.amount.amount) || 0;
        }
        if (applied.coupon?.name) {
          couponName = applied.coupon.name;
        }
      } else if (updatedCart.lineItems?.[0]?.discounts?.[0]?.amountOff?.amount) {
        discountAmount = parseFloat(updatedCart.lineItems[0].discounts[0].amountOff.amount) || 0;
      }

      const origPrice = Number(coursePrice) || parseFloat(updatedCart.lineItems?.[0]?.pricing?.breakdown?.fullPrice?.amount) || 145;
      if (discountAmount <= 0 && updatedCart.subtotal?.amount) {
        const subtotal = parseFloat(updatedCart.subtotal.amount) || 0;
        if (origPrice > subtotal) {
          discountAmount = origPrice - subtotal;
        }
      }

      const finalPrice = Math.max(0, origPrice - discountAmount);

      return {
        valid: true,
        code: cleanCode,
        couponName,
        discount: discountAmount,
        finalPrice,
        cartId,
        message: `Coupon "${cleanCode}" applied! You saved $${discountAmount.toFixed(2)}.`
      };
    } catch (err) {
      console.warn('Wix native coupon validation error:', err);
      return {
        valid: false,
        code: cleanCode,
        message: err.message || `Unable to validate coupon "${cleanCode}".`
      };
    }
  }

  // --- BOOKINGS ---
  async createBooking(bookingData) {
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'Bookings',
        dataItem: { data: bookingData }
      })
    });
    return res.json();
  }

  // --- WIX PAYMENTS & CHECKOUT ---
  async createWixCheckout(checkoutDetails) {
    const {
      courseId,
      course,
      title,
      sessionDate,
      city,
      venue,
      studentName,
      studentEmail,
      studentPhone,
      couponCode,
      existingCartId
    } = checkoutDetails;

    const storeProductId = this.resolveStoreProductId(course || courseId);
    if (!storeProductId) {
      throw new Error('Selected course is missing a valid catalog ID.');
    }

    const noteParts = [
      title ? `Course: ${title}` : '',
      sessionDate ? `Session: ${sessionDate}` : '',
      venue || city ? `Location: ${[venue, city].filter(Boolean).join(', ')}` : '',
      studentName ? `Student: ${studentName}` : ''
    ].filter(Boolean);
    const noteText = (checkoutDetails.customNote && String(checkoutDetails.customNote).trim())
      ? String(checkoutDetails.customNote).trim()
      : noteParts.join(' | ');

    let cartId = existingCartId;

    // 1. If no pre-validated cart exists, create a new one with the Wix Stores item
    if (!cartId) {
      const cartRes = await this.fetchApi('/ecom/v2/carts', {
        method: 'POST',
        body: JSON.stringify({
          catalogItems: [
            {
              catalogReference: {
                appId: '215238eb-22a5-4c36-9e7b-e7c08025e04e', // Wix Stores Catalog
                catalogItemId: storeProductId
              },
              quantity: 1
            }
          ],
          ...(noteText ? { note: noteText } : {})
        })
      });

      const cartData = await cartRes.json().catch(() => ({}));
      if (!cartRes.ok || !cartData?.cart?.id) {
        const errMsg = cartData?.message || cartData?.details?.applicationError?.description || `Failed to create Wix checkout cart (${cartRes.status})`;
        throw new Error(errMsg);
      }
      cartId = cartData.cart.id;

      // 2. If coupon code was supplied, apply it dynamically to the cart
      if (couponCode && couponCode.trim()) {
        try {
          await this.fetchApi(`/ecom/v2/carts/${cartId}/add-coupon`, {
            method: 'POST',
            body: JSON.stringify({
              coupon: { code: couponCode.trim().toUpperCase() }
            })
          });
        } catch (couponErr) {
          console.warn('Wix Cart coupon application note:', couponErr);
        }
      }
    }

    // 3. Attach student contact info and course details note to cart
    try {
      const cleanName = (studentName || '').trim();
      const [firstName, ...restName] = cleanName ? cleanName.split(/\s+/) : [];
      const lastName = restName.join(' ');
      const customerInfo = {
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
        ...(studentEmail ? { email: studentEmail.trim() } : {}),
        ...(studentPhone ? { phone: studentPhone.trim() } : {})
      };
      if (Object.keys(customerInfo).length > 0 || noteText) {
        await this.fetchApi(`/ecom/v2/carts/${cartId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            cart: {
              ...(Object.keys(customerInfo).length > 0 ? { customerInfo } : {}),
              ...(noteText ? { note: noteText } : {})
            }
          })
        });
      }
    } catch (patchErr) {
      console.warn('Wix Cart customerInfo update warning:', patchErr);
    }

    // 4. Generate official Wix Headless hosted checkout Redirect Session URL
    const origin = (typeof window !== 'undefined' && window.location && window.location.origin)
      ? window.location.origin
      : 'https://headless-zoxjvmdldqa-cmsscaleup-140a.wix-site-host.com';

    const redirectRes = await this.fetchApi('/_api/redirects-api/v1/redirect-session', {
      method: 'POST',
      body: JSON.stringify({
        ecomCheckout: { checkoutId: cartId },
        callbacks: {
          postFlowUrl: `${origin}/book`,
          thankYouPageUrl: `${origin}/book?paymentStatus=success`
        }
      })
    });

    const redirectData = await redirectRes.json().catch(() => ({}));
    const checkoutUrl = redirectData?.redirectSession?.fullUrl;
    if (!redirectRes.ok || !checkoutUrl) {
      const errMsg = redirectData?.message || `Failed to create Wix checkout redirect session (${redirectRes.status})`;
      throw new Error(errMsg);
    }

    return {
      checkoutId: cartId,
      checkoutUrl
    };
  }

  async createPaymentLink(paymentDetails) {
    const res = await this.createWixCheckout(paymentDetails);
    return {
      paymentLink: {
        id: res.checkoutId,
        url: res.checkoutUrl,
        links: { url: { url: res.checkoutUrl } }
      }
    };
  }

  async getBookings() {
    try {
      const all = [];
      let offset = 0;
      const limit = 100;
      while (offset < 2000) {
        const res = await this.fetchApi('/wix-data/v2/items/query', {
          method: 'POST',
          body: JSON.stringify({
            dataCollectionId: 'Bookings',
            query: {
              sort: [{ fieldName: '_createdDate', order: 'DESC' }],
              paging: { limit, offset }
            }
          })
        });
        const data = await res.json();
        const items = data?.dataItems || [];
        all.push(...items.map(item => ({ id: item.id, ...item.data })));
        if (items.length < limit) break;
        offset += limit;
      }
      return all;
    } catch (e) {
      console.error('Error fetching bookings:', e);
      return [];
    }
  }

  // --- BLOGS ---
  async getBlogs() {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'Blogs',
          query: {
            paging: { limit: 50 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          return data.dataItems.map(item => ({
            id: item.id,
            ...item.data
          }));
        }
      }
      return this.getDefaultBlogs();
    } catch (e) {
      console.warn('Error fetching blogs from Wix CMS, using default list:', e);
      return this.getDefaultBlogs();
    }
  }

  // --- LOCATIONS CMS ---
  async getLocations() {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'Locations',
          query: {
            sort: [{ fieldName: 'order', order: 'ASC' }],
            paging: { limit: 100 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          return data.dataItems.map(item => ({
            id: item.id,
            ...item.data
          }));
        }
      }
      return this.getDefaultLocations();
    } catch (e) {
      console.warn('Error fetching locations from Wix CMS:', e);
      return this.getDefaultLocations();
    }
  }

  async addLocation(locData) {
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'Locations',
        dataItem: { data: locData }
      })
    });
    return res.json();
  }

  async updateLocation(id, locData) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        dataCollectionId: 'Locations',
        dataItem: { data: locData }
      })
    });
    return res.json();
  }

  async deleteLocation(id) {
    const res = await this.fetchApi(`/wix-data/v2/items/${id}?dataCollectionId=Locations`, {
      method: 'DELETE'
    });
    return res.status === 200;
  }

  getDefaultLocations() {
    return [
      { id: "loc-1", city: "Thunder Bay", venue: "Current River Community Centre", address: "450 Dewe Avenue, Thunder Bay", description: "Main headquarters and primary regular training location.", order: 1 },
      { id: "loc-2", city: "Thunder Bay", venue: "Vickers Heights Community Centre", address: "107 Broadway Avenue, Thunder Bay", description: "Accessible south-end training facility.", order: 2 },
      { id: "loc-3", city: "Thunder Bay", venue: "West Thunder Community Centre", address: "915 Edward St S, Thunder Bay", description: "Spacious training hall with ample parking.", order: 3 },
      { id: "loc-4", city: "Thunder Bay", venue: "North End Community Centre", address: "954 Huron Ave, Thunder Bay", description: "North-end community center venue.", order: 4 },
      { id: "loc-5", city: "Nipigon", venue: "Nipigon Community Centre", address: "138 Wadsworth Dr, Nipigon, ON", description: "Serving the Township of Nipigon and Red Rock communities.", order: 5 },
      { id: "loc-6", city: "Terrace Bay", venue: "Terrace Bay Community Centre", address: "1 Selkirk Ave, Terrace Bay, ON", description: "Serving North Shore businesses and residents.", order: 6 }
    ];
  }

  getGroupedLocations(locs = null) {
    const list = locs && locs.length ? locs : this.getDefaultLocations();
    const grouped = {};
    list.forEach(item => {
      const c = item.city || 'Thunder Bay';
      if (!grouped[c]) grouped[c] = [];
      grouped[c].push(item);
    });
    return grouped;
  }

  // --- HOME HIGHLIGHTS CMS ---
  async getHomeHighlights() {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'HomeHighlights',
          query: {
            sort: [{ fieldName: 'order', order: 'ASC' }],
            paging: { limit: 50 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          return data.dataItems.map(item => ({
            id: item.id,
            ...item.data,
            imageUrl: this.resolveImageUrl(item.data.imageUrl || item.data.image, 'https://static.wixstatic.com/media/2c3d7b_39839bc5388e4600b74859f9a2c7f3a1~mv2.jpg')
          }));
        }
      }
      return this.getDefaultHomeHighlights();
    } catch (e) {
      console.warn('Error fetching home highlights from Wix CMS:', e);
      return this.getDefaultHomeHighlights();
    }
  }

  getDefaultHomeHighlights() {
    return [
      { id: "hh-1", title: "Canadian Red Cross Certified", description: "Earn an Intermediate First Aid certification recognized across Canada by employers and colleges.", imageUrl: "https://static.wixstatic.com/media/2c3d7b_39839bc5388e4600b74859f9a2c7f3a1~mv2.jpg", order: 1 },
      { id: "hh-2", title: "WSIB-Compliant Training", description: "Meet Ontario workplace health and safety legislative training requirements with confidence.", imageUrl: "https://static.wixstatic.com/media/2c3d7b_82a57891a9bf4c1f938f772967e22bbc~mv2.jpg", order: 2 },
      { id: "hh-3", title: "Flexible Learning Options", description: "Choose in-class or blended learning options to fit demanding work and personal schedules.", imageUrl: "https://static.wixstatic.com/media/81bfa3_b1e1da981c734076a2c8305733190a61~mv2.png", order: 3 },
      { id: "hh-4", title: "3-Year Certification Validity", description: "Intermediate First Aid and CPR Level C certifications remain valid for up to three years.", imageUrl: "https://static.wixstatic.com/media/2c3d7b_da911de336714a9cb0e32d5b2cec49b3~mv2.jpg", order: 4 },
      { id: "hh-5", title: "Recertification Available", description: "Keep your certification active with a one-day recertification course at a discounted rate.", imageUrl: "https://static.wixstatic.com/media/2c3d7b_f0327b6872624c5bbb9b7e00a185e1c4~mv2.jpg", order: 5 },
      { id: "hh-6", title: "Experienced Instructors", description: "Learn from certified instructors who keep training interactive, practical, and supportive.", imageUrl: "https://static.wixstatic.com/media/2c3d7b_fa9106025dc2418188e9f01cf93c78c4~mv2.jpg", order: 6 }
    ];
  }

  // --- FAQS CMS ---
  async getFAQs() {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'FAQs',
          query: {
            sort: [{ fieldName: 'order', order: 'ASC' }],
            paging: { limit: 100 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          return data.dataItems.map(item => ({
            id: item.id,
            q: item.data.question || item.data.q,
            a: item.data.answer || item.data.a,
            ...item.data
          }));
        }
      }
      return this.getDefaultFAQs();
    } catch (e) {
      console.warn('Error fetching FAQs from Wix CMS:', e);
      return this.getDefaultFAQs();
    }
  }

  getDefaultFAQs() {
    return [
      // Course Options and Availability
      {
        id: "faq-1",
        category: "Course Options and Availability",
        q: "Are your First Aid and CPR courses WSIB approved?",
        a: "Yes. Our eligible workplace First Aid courses are delivered through the Canadian Red Cross and meet the applicable WSIB workplace First Aid training requirements in Ontario. Successful participants receive official Canadian Red Cross certification.",
        order: 1
      },
      {
        id: "faq-2",
        category: "Course Options and Availability",
        q: "Which First Aid course should I take?",
        a: "The right course depends on your occupation, workplace, educational program and individual certification requirements.\n\n• Intermediate First Aid (Standard First Aid): Comprehensive training suitable for a wide range of workplace and educational requirements.\n• Basic First Aid (Emergency First Aid): Foundational training covering essential lifesaving skills.\n• CPR/AED Level C: Training focused on CPR, AED use and choking emergencies involving adults, children and infants.\n• Basic Life Support (BLS): Specialized training that may be required by healthcare employers and educational institutions.\n\nWe recommend confirming your specific requirements with your employer, school or governing organization before registering. If you are unsure, our team will be happy to guide you.",
        order: 2
      },
      {
        id: "faq-3",
        category: "Course Options and Availability",
        q: "What is the difference between Intermediate and Basic First Aid?",
        a: "Basic First Aid focuses on essential skills for recognizing and responding to common life-threatening emergencies.\n\nIntermediate First Aid provides more comprehensive training, covering additional injuries, sudden medical emergencies and a broader range of emergency situations.\n\nBoth courses offered by Kanova Life include CPR/AED Level C training.",
        order: 3
      },
      {
        id: "faq-4",
        category: "Course Options and Availability",
        q: "Why have Standard First Aid and Emergency First Aid been renamed?",
        a: "Effective June 22, 2026, Ontario's Workplace Safety and Insurance Board (WSIB) introduced updated First Aid training requirements aligned with the Canadian Standards Association (CSA) Z1210:24 standard.\n\nAs part of this update:\n• Standard First Aid is now known as Intermediate First Aid.\n• Emergency First Aid is now known as Basic First Aid.\n\nThe renamed certifications continue to satisfy their corresponding workplace First Aid requirements in Ontario. Existing certificates issued before this change remain valid until their original expiry date.",
        order: 4
      },
      {
        id: "faq-5",
        category: "Course Options and Availability",
        q: "Do I need to book First Aid and CPR separately?",
        a: "No. Both our Intermediate First Aid and Basic First Aid courses include CPR/AED Level C. Upon successfully completing the applicable course requirements, your certification will reflect both First Aid and CPR/AED training.",
        order: 5
      },
      {
        id: "faq-6",
        category: "Course Options and Availability",
        q: "Is Basic Life Support (BLS) the same as Basic First Aid?",
        a: "No. Basic First Aid is designed for individuals requiring general first aid skills, while Basic Life Support focuses on professional-level resuscitation and team-based emergency response.",
        order: 6
      },
      {
        id: "faq-7",
        category: "Course Options and Availability",
        q: "How long does each First Aid and CPR course take?",
        a: "Our courses are designed to provide flexibility while ensuring participants receive the required practical training.\n\n• Intermediate First Aid CPR/AED Level C (Blended): Online learning 8 hours | Classroom training 7.5 hours\n• Basic First Aid CPR/AED Level C (Blended): Online learning 4 hours | Classroom training 5 hours\n• CPR/AED Level C (Blended): Online learning 3 hours | Classroom training 3 hours\n• Intermediate First Aid CPR/AED Level C Recertification: Online learning Not required | Classroom training 7.5 hours\n\nOnline learning times are approximate and may vary depending on the participant's learning pace. Classroom teaching hours exclude breaks. Your exact classroom schedule will be provided when booking.",
        order: 7
      },
      {
        id: "faq-8",
        category: "Course Options and Availability",
        q: "Do I need any previous First Aid knowledge or experience?",
        a: "Not at all! Our full First Aid and CPR courses are designed for individuals with varying levels of knowledge and experience, including complete beginners.\n\nOur instructors will guide you through the required theory, practical demonstrations and hands-on exercises to help you develop the skills and confidence to respond to emergencies.\n\nRecertification courses, however, require participants to meet specific certification eligibility requirements.",
        order: 8
      },
      {
        id: "faq-9",
        category: "Course Options and Availability",
        q: "Is there a minimum age requirement to attend a First Aid course?",
        a: "First Aid education can benefit individuals of all ages. Participants must be able to understand the course content, actively participate in training and successfully demonstrate the required practical skills to obtain certification.\n\nIf you are registering a participant under the age of 18, please contact us before booking so we can discuss course suitability and any necessary arrangements.",
        order: 9
      },
      {
        id: "faq-10",
        category: "Course Options and Availability",
        q: "Can I take a First Aid course even if I do not need it for work?",
        a: "Absolutely! First Aid training is valuable for everyone, including parents, caregivers, students, volunteers and individuals who want to be better prepared for everyday emergencies. You do not need an employment-related requirement to register for our public courses.",
        order: 10
      },
      {
        id: "faq-11",
        category: "Course Options and Availability",
        q: "Will you introduce additional training programs in the future?",
        a: "Yes. As Kanova Life grows, we intend to expand our services to include Basic Life Support, Child Care First Aid, Marine First Aid and respirator fit testing. New programs will be introduced subject to the necessary qualifications, applicable authorizations, resources and community demand.",
        order: 11
      },
      {
        id: "faq-12",
        category: "Course Options and Availability",
        q: "Do you offer free First Aid awareness sessions?",
        a: "Kanova Life intends to organize free First Aid awareness sessions in collaboration with interested community organizations and First Nations communities.\n\nThese sessions are designed to promote awareness and encourage community preparedness. They are non-certification sessions and do not replace formal First Aid or CPR certification training.",
        order: 12
      },
      // Certificates and Recertification
      {
        id: "faq-13",
        category: "Certificates and Recertification",
        q: "How long will my First Aid and CPR certification remain valid?",
        a: "Canadian Red Cross certifications for Intermediate First Aid, Basic First Aid and CPR/AED Level C are valid for three years from the date of successful course completion.\n\nCertain employers, professional bodies and educational institutions may require more frequent renewal. We recommend confirming your organization's specific requirements and renewing your certification before it expires.",
        order: 13
      },
      {
        id: "faq-14",
        category: "Certificates and Recertification",
        q: "When and how will I receive my certificate?",
        a: "Upon successfully completing all required course components and assessments, you will receive an official digital certificate issued by the Canadian Red Cross.\n\nYour certificate will be available through your My Red Cross account and can be downloaded, printed or shared electronically with your employer or educational institution.\n\nPlease allow up to 10 business days for processing. If you experience any difficulties accessing your certificate, contact us and we will be happy to assist you.",
        order: 14
      },
      {
        id: "faq-15",
        category: "Certificates and Recertification",
        q: "Can I receive proof of training while waiting for my official certificate?",
        a: "If you urgently require proof of successful course completion, please speak with your instructor or contact our team.\n\nWe will review your course completion status and advise you on any available documentation in accordance with Canadian Red Cross procedures.",
        order: 15
      },
      {
        id: "faq-16",
        category: "Certificates and Recertification",
        q: "How can an employer verify my Canadian Red Cross certificate?",
        a: "Canadian Red Cross certificates can be verified through the official certificate validation service at myrc.redcross.ca.\n\nThe person verifying the certificate will need the certificate identification number and the certificate holder's last name.",
        order: 16
      },
      {
        id: "faq-17",
        category: "Certificates and Recertification",
        q: "Will my First Aid certificate be accepted outside Ontario?",
        a: "Yes, Canadian Red Cross First Aid certifications are widely recognized across Canada. However, workplace requirements and certification recognition may vary between provinces, territories and professions.\n\nIf you intend to use your certificate outside Ontario, we recommend confirming acceptance with the relevant employer, institution or regulatory authority.",
        order: 17
      },
      {
        id: "faq-18",
        category: "Certificates and Recertification",
        q: "How can I obtain a replacement for a lost First Aid certificate?",
        a: "If you have misplaced your Canadian Red Cross certificate, you can retrieve a digital copy by signing in to your account at myrc.redcross.ca and navigating to the My Certifications section.\n\nIf you are unable to locate your certificate or access your account, please contact us with your full name, course date and training location. We will help you identify the appropriate next steps.",
        order: 18
      },
      {
        id: "faq-19",
        category: "Certificates and Recertification",
        q: "What should I do if my name is incorrect on my certificate?",
        a: "Please contact us as soon as you identify an error.\n\nWe will review your registration and course records and assist with requesting the necessary correction through the appropriate Canadian Red Cross procedures.\n\nTo help prevent delays, please ensure that your personal information is entered accurately when registering.",
        order: 19
      },
      {
        id: "faq-20",
        category: "Certificates and Recertification",
        q: "Can I renew my certificate if it has expired or was issued by another training provider?",
        a: "An expired certificate is not eligible for recertification. You will need to complete the applicable full certification course.\n\nIf your current Intermediate or Standard First Aid certificate was issued by another recognized training provider, you may be still eligible for recertification, subject to applicable Canadian Red Cross and Ontario WSIB requirements.\n\nYour certificate must be valid, eligible for renewal and must not have already been recertified where the one-time renewal restriction applies.\n\nPlease contact us before registering if you are uncertain about your eligibility.",
        order: 20
      },
      {
        id: "faq-21",
        category: "Certificates and Recertification",
        q: "How early can I renew my First Aid certificate?",
        a: "Eligible participants may complete their recertification before their existing certificate expires. At Kanova Life, we recommend arranging your recertification approximately 30 to 60 days in advance to avoid interruptions to your certification status.\n\nPlease note that your new three-year certification period begins on the date of successful recertification, rather than the expiry date of your existing certificate.",
        order: 21
      },
      {
        id: "faq-22",
        category: "Certificates and Recertification",
        q: "Do you offer Basic First Aid recertification?",
        a: "We do not currently offer a separate Basic First Aid recertification course. Participants wishing to renew their Basic First Aid certification should register for the applicable full course.",
        order: 22
      },
      {
        id: "faq-23",
        category: "Certificates and Recertification",
        q: "Do you offer CPR/AED Level C recertification?",
        a: "Our current course portfolio includes the full CPR/AED Level C blended course. A separate CPR/AED Level C recertification course is not currently available through Kanova Life.",
        order: 23
      },
      {
        id: "faq-24",
        category: "Certificates and Recertification",
        q: "Can I receive proof of participation if I do not qualify for certification?",
        a: "Where permitted under Canadian Red Cross standards, participants who attend training but are unable to meet the required certification criteria may receive a letter acknowledging their participation.\n\nA letter of participation is not a First Aid certificate and cannot be used as a substitute for required certification.",
        order: 24
      },
      {
        id: "faq-25",
        category: "Certificates and Recertification",
        q: "Will I receive a reminder before my certificate expires?",
        a: "With your consent, Kanova Life may send you a reminder before your certification expires, together with information about upcoming training dates and applicable renewal options.\n\nYou remain responsible for monitoring your certification expiry date and meeting your employer's or organization's renewal requirements.",
        order: 25
      },
      // Blended Learning and Technical Support
      {
        id: "faq-26",
        category: "Blended Learning and Technical Support",
        q: "What is blended First Aid training, and how does it work?",
        a: "Blended learning combines the convenience of self-paced online education with hands-on classroom instruction.\n\nTraining is divided into two components:\n• Online learning: Complete the theoretical portion at your own pace before attending your scheduled classroom session.\n• Classroom learning: Practise essential First Aid and CPR skills, participate in realistic scenarios and complete the required assessments under the guidance of a certified instructor.\n\nBoth components must be successfully completed to obtain certification.",
        order: 26
      },
      {
        id: "faq-27",
        category: "Blended Learning and Technical Support",
        q: "Can I obtain a recognized First Aid certificate entirely online?",
        a: "No. Recognized workplace First Aid certification in Ontario requires practical instruction and demonstration of skills.\n\nAlthough the theoretical component of our blended courses can be completed online, participants must attend the scheduled classroom session and successfully meet all applicable course requirements.\n\nThis ensures that participants develop not only the knowledge but also the practical ability to respond to emergencies.",
        order: 27
      },
      {
        id: "faq-28",
        category: "Blended Learning and Technical Support",
        q: "How do I access the online component of my course?",
        a: "Following registration and course enrollment, you will receive instructions for accessing the online learning component through the Canadian Red Cross.\n\nYou can access your training by signing in at myrc.redcross.ca and navigating to My Profile → My Online Courses.\n\nIf you have not received your access instructions, please check your spam or junk email folder. If you require further assistance, contact our team.",
        order: 28
      },
      {
        id: "faq-29",
        category: "Blended Learning and Technical Support",
        q: "Do I need to create a new My Red Cross account if I already have one?",
        a: "No. If you already have a My Red Cross account, you should normally continue using that account.\n\nWe recommend registering with the email address associated with your existing account to help ensure your training and certification records remain correctly linked.",
        order: 29
      },
      {
        id: "faq-30",
        category: "Blended Learning and Technical Support",
        q: "What should I do if I have forgotten my My Red Cross password?",
        a: "Visit myrc.redcross.ca and follow the password recovery instructions on the sign-in page.\n\nIf you continue to experience difficulties, you may contact Canadian Red Cross technical support or reach out to us for assistance.",
        order: 30
      },
      {
        id: "faq-31",
        category: "Blended Learning and Technical Support",
        q: "Do I have to complete the online course in one sitting?",
        a: "No. The online component of your blended course is self-paced, allowing you to complete it over multiple sessions.\n\nYour progress is saved within the learning platform, enabling you to continue from where you previously stopped. All required online learning must be completed before your scheduled classroom session.",
        order: 31
      },
      {
        id: "faq-32",
        category: "Blended Learning and Technical Support",
        q: "Can I complete my online training using a smartphone or tablet?",
        a: "Device compatibility may vary depending on the Canadian Red Cross learning platform and your device settings.\n\nFor a more convenient learning experience, we recommend using a desktop or laptop computer with a reliable internet connection.\n\nIf you experience technical difficulties, please contact us before your classroom training date.",
        order: 32
      },
      {
        id: "faq-33",
        category: "Blended Learning and Technical Support",
        q: "What if I do not have reliable internet access?",
        a: "Please contact us before registering if you have limited internet access or difficulty using online learning platforms.\n\nWe will explain the applicable course requirements and discuss any available training options. However, the mandatory online component of a blended course cannot be waived.",
        order: 33
      },
      {
        id: "faq-34",
        category: "Blended Learning and Technical Support",
        q: "How long is my online training completion valid?",
        a: "Canadian Red Cross-national program standards require participants to complete the classroom component within six weeks of completing their online training, subject to any applicable provincial requirements.\n\nIf you need to change your classroom date, please contact us so we can confirm whether your existing online completion remains eligible or whether the online component must be repeated.",
        order: 34
      },
      {
        id: "faq-35",
        category: "Blended Learning and Technical Support",
        q: "What happens if I haven't completed the online training before my classroom session?",
        a: "The online component is a mandatory prerequisite for attending the classroom portion of a blended course.\n\nIf you have not completed the required online learning, you will not be permitted to proceed with the classroom session and may need to reschedule your training in accordance with our booking and rescheduling policy.\n\nIf you are experiencing technical difficulties or other challenges, please contact us as early as possible so we can assist you.",
        order: 35
      },
      {
        id: "faq-36",
        category: "Blended Learning and Technical Support",
        q: "Is there an assessment at the end of the online training?",
        a: "Yes. The online learning component includes knowledge checks designed to assess your understanding of the course material.\n\nCompleting these assessments does not remove the requirement to complete the applicable classroom knowledge evaluation and practical skills assessments.",
        order: 36
      },
      {
        id: "faq-37",
        category: "Blended Learning and Technical Support",
        q: "Is my online completion certificate the same as my final First Aid certificate?",
        a: "No. The online completion document confirms that you have successfully completed the theoretical component of your blended course.\n\nYour official First Aid or CPR certificate is issued only after you have successfully completed the classroom training and met all applicable certification requirements.",
        order: 37
      },
      {
        id: "faq-38",
        category: "Blended Learning and Technical Support",
        q: "Can I access my First Aid learning materials after completing the course?",
        a: "Canadian Red Cross digital learning materials associated with your course may be accessed through the My Digital Books section of your My Red Cross account.\n\nWe encourage participants to revisit their authorized learning resources regularly to reinforce their knowledge and maintain confidence in their First Aid skills.",
        order: 38
      },
      // Booking and Payments
      {
        id: "faq-39",
        category: "Booking and Payments",
        q: "How far in advance do you publish upcoming training dates?",
        a: "Kanova Life aims to publish scheduled training dates at least one month in advance, helping individuals and employers plan around work commitments, travel arrangements and certification deadlines.\n\nWe encourage participants to check our online course calendar regularly for upcoming availability.",
        order: 39
      },
      {
        id: "faq-40",
        category: "Booking and Payments",
        q: "How do I register for a course, and how will I know my booking is confirmed?",
        a: "Registering with Kanova Life is simple:\n• Select your required course.\n• Choose your preferred training city, location and available date.\n• Complete your registration details.\n• Make your payment through our secure checkout.\n\nOnce your booking is successfully completed, you will receive a confirmation email containing your course details, payment receipt, venue information and any necessary preparation instructions. If you have not received your access instructions, please check your spam or junk email folder. If you require further assistance, contact our team.\n\nIf you have difficulty registering online, we are happy to assist you over the phone.",
        order: 40
      },
      {
        id: "faq-41",
        category: "Booking and Payments",
        q: "Can I register for a course over the phone or on behalf of someone else?",
        a: "Absolutely! If you prefer not to register online, our team can assist you with telephone registration and provide a secure payment link.\n\nEmployers, family members and organizations may also arrange bookings on behalf of participants. Please ensure the actual participant's information is entered accurately, as these details will be used for course administration and certification.",
        order: 41
      },
      {
        id: "faq-42",
        category: "Booking and Payments",
        q: "Can I attend a course without registering in advance?",
        a: "Advance registration is required so that we can prepare the appropriate course materials, equipment and participant records.\n\nIf you require last-minute training, please contact us to check availability before travelling to the training venue.",
        order: 42
      },
      {
        id: "faq-43",
        category: "Booking and Payments",
        q: "Can I join a waiting list if my preferred course is fully booked?",
        a: "Yes. If your preferred course has reached its maximum capacity, you may contact us to request placement on a waiting list.\n\nShould a seat become available, we will contact eligible participants regarding the available opportunity. Joining a waiting list does not guarantee a confirmed booking.",
        order: 43
      },
      {
        id: "faq-44",
        category: "Booking and Payments",
        q: "What payment methods do you accept?",
        a: "We accept all sort of online card payments through our secure website checkout. Participants registering over the phone may also receive a secure payment link to complete their payment independently.\n\nAvailable payment methods and the total course fee, including applicable taxes, will be displayed before you complete your booking.\n\nAll payments are processed securely to help protect your personal and financial information.",
        order: 44
      },
      {
        id: "faq-45",
        category: "Booking and Payments",
        q: "What should I do if my payment fails or I believe I have been charged twice?",
        a: "Please contact us with your booking details and the approximate time of the transaction.\n\nWe will review the available payment records and assist with identifying any registration or transaction issues.\n\nFor your security, never send your full card number, security code or banking password by email.",
        order: 45
      },
      {
        id: "faq-46",
        category: "Booking and Payments",
        q: "What if I do not receive my booking confirmation email?",
        a: "Please check your spam or junk email folder and confirm that the correct email address was provided during registration.\n\nIf you are still unable to locate your confirmation, contact us with your registration details so we can verify the status of your booking.",
        order: 46
      },
      {
        id: "faq-47",
        category: "Booking and Payments",
        q: "What if I forgot to apply my organization's promotional code?",
        a: "Please contact us with your booking reference and information about your participating organization.\n\nWe will review your request against the applicable promotional terms and confirm whether any adjustment is available. Retrospective discounts are not automatically guaranteed.",
        order: 47
      },
      {
        id: "faq-48",
        category: "Booking and Payments",
        q: "What happens if I accidentally register for the wrong course?",
        a: "Please contact us immediately if you believe you have selected an incorrect course.\n\nWe will review your booking and explain any available alternatives, subject to course availability, prerequisites, applicable fees and booking terms.\n\nWe strongly encourage participants to confirm their required certification before registering.",
        order: 48
      },
      // Rescheduling, Cancellations and Attendance
      {
        id: "faq-49",
        category: "Rescheduling, Cancellations and Attendance",
        q: "Can I reschedule my course after booking?",
        a: "Yes. We understand that work commitments, personal circumstances and unexpected events can affect your availability.\n\nParticipants may request a transfer to another available training date in accordance with our rescheduling and cancellation policy.\n\nPlease contact us as early as possible to discuss available options. All transfers are subject to seat availability and the applicable notice period.",
        order: 49
      },
      {
        id: "faq-50",
        category: "Rescheduling, Cancellations and Attendance",
        q: "Can I change my training location after registering?",
        a: "Requests to transfer to another Kanova Life training location may be considered, subject to course availability, applicable certification requirements and our booking terms.\n\nPlease contact us before attending an alternative location, as your existing booking is associated with a specific course, date and venue.",
        order: 50
      },
      {
        id: "faq-51",
        category: "Rescheduling, Cancellations and Attendance",
        q: "Can I transfer my booking to another person?",
        a: "Please contact us before deciding for another individual to attend in your place.\n\nAny substitution must be reviewed against the applicable booking terms, course prerequisites, learner registration requirements and online training status.\n\nOnline training accounts and course completion records cannot simply be transferred between individuals.",
        order: 51
      },
      {
        id: "faq-52",
        category: "Rescheduling, Cancellations and Attendance",
        q: "What is your cancellation and refund policy?",
        a: "We understand that circumstances can change. Our cancellation and refund policy is designed to provide flexibility while allowing us to maintain dependable training schedules.\n\n• More than 7 days before the course: Full refund or one free transfer to an available date.\n• Between 7 days and 72 hours before the course, inclusive: Transfer or partial refund in accordance with our published booking terms.\n• Less than 72 hours before the course: Generally non-refundable.\n• Cancellation by Kanova Life: Full refund or free transfer to another available date.\n\nExceptional circumstances and emergencies will be reviewed individually.\nAll applicable terms will be available before completing your booking.",
        order: 52
      },
      {
        id: "faq-53",
        category: "Rescheduling, Cancellations and Attendance",
        q: "Will my course still run if there are not enough participants?",
        a: "Yes! Low enrolment alone will never be a reason for us to cancel your scheduled course.\n\nAt Kanova Life, we recognize that participants and employers make important arrangements around their training dates, including travel, work schedules and certification deadlines.\n\nOur confirmed-to-run approach is designed to give you confidence when booking, regardless of class size.\n\nIn exceptional circumstances involving unsafe travel conditions, instructor illness, venue unavailability or an inability to meet required training standards, affected participants will be contacted and offered a full refund or a free transfer to another available date.",
        order: 53
      },
      {
        id: "faq-54",
        category: "Rescheduling, Cancellations and Attendance",
        q: "What happens if I arrive late, become unwell or miss my scheduled course?",
        a: "Participants are required to attend and actively participate in the entire course to meet Canadian Red Cross certification requirements.\n\nArriving late or missing a portion of your training may affect your eligibility to complete the course and receive certification.\n\nIf you are running late, feeling unwell or unable to attend for any reason, please contact us as soon as possible. We will review your circumstances and explain the available options in accordance with our course requirements and rescheduling policy.",
        order: 54
      },
      // Training Experience and Classroom Facilities
      {
        id: "faq-55",
        category: "Training Experience and Classroom Facilities",
        q: "Where are your training locations, and is parking available?",
        a: "Kanova Life provides regularly scheduled First Aid and CPR training across Northwestern Ontario, including:\n• Thunder Bay\n• Nipigon\n• Atikokan\n• Terrace Bay\n• Schreiber\n\nWe deliver training in suitable community centres and other training facilities, bringing essential lifesaving education closer to where you live and work.\n\nVenue addresses, directions and available parking information will be provided with your booking confirmation. If you have specific accessibility requirements, please contact us before attending. If you have not received your confirmation email, please check your spam or junk email folder. If you require further assistance, contact our team.",
        order: 55
      },
      {
        id: "faq-56",
        category: "Training Experience and Classroom Facilities",
        q: "What should I bring and wear on the day of my training?",
        a: "To make your training experience comfortable and productive, we recommend bringing:\n• Your booking confirmation.\n• Personal identification.\n• Proof of online course completion, where applicable.\n• Your existing valid certificate, if attending recertification.\n• Comfortable clothing suitable for practical activities.\n• A water bottle, lunch or snacks.\n\nKanova Life provides the necessary training equipment and required course learning materials. Participants are not expected to purchase or bring their own First Aid training equipment.",
        order: 56
      },
      {
        id: "faq-57",
        category: "Training Experience and Classroom Facilities",
        q: "How many participants will be in my First Aid class?",
        a: "Kanova Life classrooms can accommodates up to 18 participants per training session to support effective instruction and meaningful practical experience, provided the applicable program standards, equipment ratios, venue capacity and instructional requirements are satisfied.",
        order: 57
      },
      {
        id: "faq-58",
        category: "Training Experience and Classroom Facilities",
        q: "Will my course finish earlier if there are fewer participants?",
        a: "Not necessarily. Course duration is determined by the applicable Canadian Red Cross program standards rather than the number of participants alone.\n\nSmaller classes may provide additional opportunities for individual feedback and practical exercises, but required teaching hours and certification criteria must still be fulfilled.",
        order: 58
      },
      {
        id: "faq-59",
        category: "Training Experience and Classroom Facilities",
        q: "Does First Aid training involve physical activity?",
        a: "Yes. Practical training may involve kneeling, performing CPR on training manikins, practising bandaging, assisting with simulated injuries and participating in emergency scenarios.\n\nIf you have concerns about your ability to participate in these activities, please discuss them privately with us before attending.",
        order: 59
      },
      {
        id: "faq-60",
        category: "Training Experience and Classroom Facilities",
        q: "What if I have difficulty reading or completing written assessments?",
        a: "We recognize that individuals have different learning needs.\n\nWhere permitted by Canadian Red Cross standards, appropriate assessment accommodations may be considered, including individually administered verbal knowledge evaluations.\n\nAccommodations are intended to support participation without changing the required learning outcomes or certification criteria.",
        order: 60
      },
      {
        id: "faq-61",
        category: "Training Experience and Classroom Facilities",
        q: "Are your courses available in languages other than English?",
        a: "Course delivery language and the availability of appropriate learning resources may vary.\n\nIf you require training or learning support in a particular language, please contact us before registering so we can discuss available arrangements within the applicable program standards.",
        order: 61
      },
      {
        id: "faq-62",
        category: "Training Experience and Classroom Facilities",
        q: "What type of equipment is used during training?",
        a: "Our training equipment includes CPR feedback manikins, infant manikins, AED trainers, training tourniquets, splints, bandaging supplies and other training aids appropriate to the selected course.\n\nThese resources allow participants to develop and practise essential skills in a controlled learning environment.",
        order: 62
      },
      {
        id: "faq-63",
        category: "Training Experience and Classroom Facilities",
        q: "How do you maintain hygiene when participants share training equipment?",
        a: "Training equipment is cleaned, inspected and maintained in accordance with applicable Canadian Red Cross requirements and manufacturer instructions.\n\nAppropriate infection prevention measures are followed during practical training, including the cleaning of shared equipment between users and the replacement of consumable supplies when required.",
        order: 63
      },
      {
        id: "faq-64",
        category: "Training Experience and Classroom Facilities",
        q: "Do participants receive a take-home First Aid practice kit?",
        a: "Kanova Life plans to provide participants with a take-home kit containing selected supplies such as gauze, bandages, triangular bandages, CPR barriers and gloves.\n\nThese materials are intended to reinforce the learning experience and encourage continued familiarity with basic First Aid supplies. The kit is not intended to replace a complete workplace or household First Aid kit.",
        order: 64
      },
      {
        id: "faq-65",
        category: "Training Experience and Classroom Facilities",
        q: "Can I bring a support person or interpreter to my class?",
        a: "If you require a support person, interpreter or similar assistance, please contact us before registering.\n\nWe will discuss your individual circumstances and determine suitable arrangements while respecting classroom safety, participant privacy, venue capacity and Canadian Red Cross certification requirements.",
        order: 65
      },
      {
        id: "faq-66",
        category: "Training Experience and Classroom Facilities",
        q: "Will there be breaks during the course?",
        a: "Appropriate breaks will be incorporated into the training schedule.\n\nHowever, participants must remain available for all mandatory instructional activities, practical exercises and assessments. Personal or work commitments should not interfere with the required course attendance.",
        order: 66
      },
      {
        id: "faq-67",
        category: "Training Experience and Classroom Facilities",
        q: "What happens if I am unable to successfully complete the course assessment?",
        a: "To receive certification, participants must:\n• Attend and actively participate throughout the course.\n• Successfully demonstrate all required practical skills.\n• Achieve a minimum score of 75% on the required knowledge evaluation.\n• Meet all other applicable Canadian Red Cross course requirements.\n\nIf you have trouble during an assessment, your instructor will provide appropriate feedback and discuss opportunities for improvement or remediation in accordance with Canadian Red Cross standards.\n\nCertification can only be issued after all required competencies have been demonstrated successfully.",
        order: 67
      },
      // Employer and Organizational Training
      {
        id: "faq-68",
        category: "Employer and Organizational Training",
        q: "Do you offer private group training, on-site workplace training and corporate discounts?",
        a: "Yes! Kanova Life provides flexible group training solutions for businesses, educational institutions, healthcare organizations, Indigenous communities and other community organizations across Northwestern Ontario.\n\nWe offer:\n• Private group training.\n• On-site workplace training at suitable facilities.\n• Individual employee registrations in scheduled public courses.\n• Customized group quotations.\n• Exclusive promotional codes for participating organizations.\n\nEmployees of participating organizations can enter their organization's promotional code during online checkout and present their staff identification during the classroom session to confirm eligibility.\n\nPlease contact us to discuss your organization's training requirements, preferred location, scheduling options and applicable pricing.",
        order: 68
      },
      {
        id: "faq-69",
        category: "Employer and Organizational Training",
        q: "Can my business book only one or two employees at a time?",
        a: "Certainly! Employers who do not require an entire private class may book individual employees into our scheduled public courses.\n\nThis option is particularly convenient for smaller businesses and organizations that need to maintain staffing levels while arranging employee training or certification renewal.",
        order: 69
      },
      {
        id: "faq-70",
        category: "Employer and Organizational Training",
        q: "Can you train large groups across different shifts?",
        a: "Yes. We can discuss organizing multiple training sessions for larger organizations or employees working different shifts.\n\nTraining arrangements will depend on instructor availability, venue suitability, equipment capacity and applicable Canadian Red Cross program standards.",
        order: 70
      },
      {
        id: "faq-71",
        category: "Employer and Organizational Training",
        q: "What facilities does my organization need to provide for on-site training?",
        a: "An appropriate training facility should provide:\n• Sufficient clear floor space for practical activities.\n• Suitable seating and instructional space.\n• Adequate lighting, heating and ventilation.\n• Access to washrooms and handwashing facilities.\n• Clear entrances, exits and safe movement around the training area.\n\nKanova Life will review the proposed facility before confirming on-site training arrangements.",
        order: 71
      },
      {
        id: "faq-72",
        category: "Employer and Organizational Training",
        q: "Can my organization request a formal training quotation?",
        a: "Yes. We can prepare a written quotation based on your organization's training requirements.\n\nQuotations may include the selected course, participant numbers, proposed dates, training location, applicable fees, payment terms and other relevant arrangements.\n\nPlease contact us with your requirements so we can prepare a suitable proposal.",
        order: 72
      },
      // Privacy, Customer Support and Quality Assurance
      {
        id: "faq-73",
        category: "Privacy, Customer Support and Quality Assurance",
        q: "Will my personal information be shared with the Canadian Red Cross?",
        a: "Certain participant information must be shared with the Canadian Red Cross for course administration, learner registration, certification and other applicable program requirements.\n\nKanova Life handles personal information in accordance with its privacy policy and applicable requirements. Access to learner records is restricted to authorized individuals who require the information for their responsibilities.",
        order: 73
      },
      {
        id: "faq-74",
        category: "Privacy, Customer Support and Quality Assurance",
        q: "Can I request access to or correction of my personal information?",
        a: "Yes. Participants may contact us to request access to their personal information or to identify information that requires correction.\n\nRequests will be handled in accordance with our privacy policy and applicable privacy requirements.",
        order: 74
      },
      {
        id: "faq-75",
        category: "Privacy, Customer Support and Quality Assurance",
        q: "How can I provide feedback or submit a complaint about my training experience?",
        a: "We welcome feedback as an essential part of maintaining and improving the quality of our services.\n\nYou may share feedback directly with your instructor, contact us by telephone or email, or use the available feedback and complaint procedures.\n\nConcerns will be reviewed respectfully, impartially and confidentially to the extent possible. Where necessary, we will seek guidance from the Canadian Red Cross and follow its applicable reporting and quality assurance procedures.\n\nParticipants may also raise their concerns directly with the Canadian Red Cross.",
        order: 75
      }
    ];
  }

  // --- FOOTER CMS ---
  async getFooterContent() {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'Footer',
          query: {
            sort: [{ fieldName: 'order', order: 'ASC' }],
            paging: { limit: 100 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          const items = data.dataItems.map(item => ({ id: item.id, ...(item.data || {}) }));
          const norm = (s) => (s || '').trim().toLowerCase().replace(/\s+/g, '_');
          const bySection = (sec) => items.filter(i => norm(i.section) === sec);
          const brandItem = bySection('brand')[0] || null;
          const locationsItem = bySection('locations')[0] || null;
          const qHeadingItem = bySection('heading_quick_links')[0] || null;
          const cHeadingItem = bySection('heading_certifications')[0] || null;
          const quickLinks = bySection('quick_link');
          const certifications = bySection('certification');
          const copyrightItem = bySection('copyright')[0] || null;

          return {
            brand: brandItem ? {
              id: brandItem.id,
              title: brandItem.title || 'Kanova Life',
              description: brandItem.description || '',
              imageUrl: this.resolveImageUrl(brandItem.imageUrl || brandItem.image, '/images/logo-light.png')
            } : null,
            locations: locationsItem ? {
              id: locationsItem.id,
              title: locationsItem.title || 'Locations:',
              description: locationsItem.description || ''
            } : null,
            quickLinksHeadingId: qHeadingItem ? qHeadingItem.id : null,
            quickLinksHeading: qHeadingItem ? (qHeadingItem.title || 'Quick Links') : 'Quick Links',
            quickLinks,
            certificationsHeadingId: cHeadingItem ? cHeadingItem.id : null,
            certificationsHeading: cHeadingItem ? (cHeadingItem.title || 'Certifications') : 'Certifications',
            certifications,
            copyrightId: copyrightItem ? copyrightItem.id : null,
            copyright: copyrightItem ? (copyrightItem.title || copyrightItem.description || '') : ''
          };
        }
      }
      return this.getDefaultFooterContent();
    } catch (e) {
      console.warn('Error fetching Footer from Wix CMS:', e);
      return this.getDefaultFooterContent();
    }
  }

  getDefaultFooterContent() {
    return {
      brand: {
        title: 'Kanova Life',
        description: 'Canadian Red Cross Training Partner based in Thunder Bay, ON. Certified First Aid, CPR/AED and BLS courses for workplaces and individuals.',
        imageUrl: '/images/logo-light.png'
      },
      locations: {
        title: 'Locations:',
        description: 'Thunder Bay, Nipigon, Terrace Bay'
      },
      quickLinksHeading: 'Quick Links',
      quickLinks: [
        { id: 'ql-1', title: 'Home', linkUrl: '/', order: 1 },
        { id: 'ql-2', title: 'All Courses', linkUrl: '/courses', order: 2 },
        { id: 'ql-3', title: 'Training Locations', linkUrl: '/locations', order: 3 },
        { id: 'ql-4', title: 'First Aid Blog', linkUrl: '/blog', order: 4 },
        { id: 'ql-5', title: 'About Us', linkUrl: '/about', order: 5 },
        { id: 'ql-6', title: 'Contact Us', linkUrl: '/contact', order: 6 },
        { id: 'ql-7', title: 'Feedback', linkUrl: '/feedback', order: 7 },
        { id: 'ql-8', title: 'Policy', linkUrl: '/policy', order: 8 }
      ],
      certificationsHeading: 'Certifications',
      certifications: [
        { id: 'cert-1', title: 'Standard First Aid (Intermediate First Aid)', linkUrl: '/course-detail?course=intermediate-first-aid-cpr-aed-level-c-blended', order: 1 },
        { id: 'cert-2', title: 'Emergency First Aid (Basic First Aid)', linkUrl: '/course-detail?course=basic-first-aid-cpr-aed-level-c-blended', order: 2 },
        { id: 'cert-3', title: 'CPR/AED Level C', linkUrl: '/course-detail?course=cpr-aed-level-c-blended', order: 3 },
        { id: 'cert-4', title: 'Basic Life Support (BLS)', linkUrl: '/course-detail?course=basic-life-support-cpr-hcp', order: 4 }
      ],
      copyright: '© 2026 Kanova Life Safety & Training. Canadian Red Cross Training Partner.'
    };
  }

  // --- CONTACT & FEEDBACK SUBMISSIONS ---
  async submitContactForm(formData) {
    const payload = {
      name: (formData.name || '').trim(),
      email: (formData.email || '').trim(),
      phone: (formData.phone || '').trim(),
      subject: (formData.subject || '').trim(),
      message: (formData.message || '').trim(),
      recipientEmail: 'contact@kanovalife.ca',
      submittedAt: new Date().toISOString()
    };
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'ContactSubmissions',
        dataItem: { data: payload }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.dataItem?.id) {
      throw new Error(data?.message || 'Unable to submit your message right now. Please try again.');
    }
    return data.dataItem;
  }

  async submitFeedbackForm(formData) {
    const payload = {
      name: (formData.name || '').trim(),
      email: (formData.email || '').trim(),
      courseTaken: (formData.courseTaken || '').trim(),
      rating: Number(formData.rating) || 5,
      experience: (formData.experience || '').trim(),
      wouldRecommend: (formData.wouldRecommend || 'Yes').trim(),
      comments: (formData.comments || '').trim(),
      recipientEmail: 'feedback@kanovalife.ca',
      submittedAt: new Date().toISOString()
    };
    const res = await this.fetchApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: 'FeedbackSubmissions',
        dataItem: { data: payload }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.dataItem?.id) {
      throw new Error(data?.message || 'Unable to submit your feedback right now. Please try again.');
    }
    return data.dataItem;
  }

  // --- PAGE CONTENT CMS ---
  async getPageContent(pageKey = 'home') {
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: 'PageContent',
          query: {
            filter: { pageKey: { $eq: pageKey } },
            paging: { limit: 50 }
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.dataItems && data.dataItems.length > 0) {
          const map = {};
          data.dataItems.forEach(item => {
            const d = item.data || {};
            const sec = d.sectionKey || item.id;
            map[sec] = { id: item.id, ...d };
          });
          return map;
        }
      }
      return this.getDefaultPageContent(pageKey);
    } catch (e) {
      console.warn(`Error fetching PageContent for ${pageKey} from Wix CMS:`, e);
      return this.getDefaultPageContent(pageKey);
    }
  }

  getDefaultPageContent(pageKey) {
    if (pageKey === 'home') {
      return {
        hero: {
          badge: "🛡️ Canadian Red Cross Training Partner",
          title: "WSIB Approved First Aid Training in Thunder Bay",
          subtitle: "As a Canadian Red Cross Training Partner, our first aid courses are WSIB approved in Ontario, so your certification meets workplace safety requirements with confidence.",
          imageUrl: "https://static.wixstatic.com/media/0ec70773d1ca4891a636a4623e110cc9.jpg",
          buttonText: "Book a Course →",
          buttonLink: "/courses",
          points: JSON.stringify({
            badgeIcon: "🛡️",
            secondaryButtonText: "View Locations",
            secondaryButtonLink: "/locations"
          })
        },
        trustbar: {
          points: JSON.stringify([
            { icon: "🏅", label: "Red Cross Certified", sub: "Valid for 3 years" },
            { icon: "🛡️", label: "WSIB Approved", sub: "Meets Ontario requirements" },
            { icon: "📍", label: "3 Communities", sub: "Thunder Bay & region" },
            { icon: "📅", label: "Easy Online Booking", sub: "Pick your date & time" }
          ])
        },
        about: {
          eyebrow: "ABOUT KANOVA LIFE",
          title: "Canadian Red Cross Training Partner in Thunder Bay",
          description: "Kanova Life provides Canadian Red Cross First Aid, CPR/AED and Basic Life Support training across Northern Ontario. Whether you need certification for your workplace, school program, or personal confidence, our experienced instructors deliver practical, hands-on courses in an engaging and supportive environment.",
          imageUrl: "https://static.wixstatic.com/media/81bfa3_04338ddf5dab4ceaa0984db581877d69~mv2.png",
          buttonText: "Browse Upcoming Sessions →",
          buttonLink: "/courses",
          points: "✓ WSIB-compliant workplace first aid training\n✓ Interactive, hands-on classroom practice with manikins & AED trainers\n✓ Serving Thunder Bay, Nipigon, Terrace Bay and surrounding areas"
        },
        courses_section: {
          eyebrow: "OUR COURSES & PROGRAMS",
          title: "Master Life-Saving Skills",
          subtitle: "Explore our 7 specialized training categories certified by the Canadian Red Cross.",
          buttonText: "View All 7 Categories & Detailed Schedules →",
          buttonLink: "/courses",
          points: JSON.stringify({
            allTabLabel: "All Categories",
            learnMoreLabel: "Learn More →",
            comingSoonBadge: "Coming Soon"
          })
        },
        highlights_section: {
          eyebrow: "QUALITY TRAINING",
          title: "Course Highlights",
          subtitle: "Why thousands of Northern Ontario professionals trust our programs."
        },
        corporate: {
          eyebrow: "PRIVATE & CORPORATE TRAINING",
          title: "Custom Group Training for Your Team",
          description: "We bring Canadian Red Cross certified training directly to your workplace, facility or community center in Northern Ontario. Flexible scheduling for groups of all sizes.",
          buttonText: "Inquire for Group Training →",
          buttonLink: "/locations"
        },
        newsletter: {
          eyebrow: "STAY INFORMED & SAVE",
          title: "Subscribe to Our Newsletter",
          description: "Stay up to date with upcoming First Aid & CPR course schedules in Thunder Bay, safety tips, workplace compliance updates, and exclusive discount codes directly to your inbox.",
          subtitle: "Enter your email address...",
          buttonText: "Subscribe →",
          points: JSON.stringify({
            privacyText: "We respect your privacy. Unsubscribe anytime with one click.",
            successMessage: "🎉 Thank you for subscribing! You will receive our latest course updates and offers."
          })
        },
        faq_section: {
          eyebrow: "COMMON QUESTIONS",
          title: "Frequently Asked Questions"
        }
      };
    }

    if (pageKey === 'courses') {
      return {
        hero: {
          badge: "🛡️ WSIB Approved & Canadian Red Cross Certified",
          title: "Training Courses & Programs",
          subtitle: "Explore our 7 specialized training categories designed for workplaces, healthcare professionals, childcare providers, and individuals across Northern Ontario."
        }
      };
    }

    if (pageKey === 'locations') {
      return {
        hero: {
          title: "Our Training Locations",
          subtitle: "Comfortable, accessible community training centers across Northern Ontario."
        }
      };
    }

    if (pageKey === 'blog') {
      return {
        hero: {
          title: "First Aid & Safety Insights",
          subtitle: "Practical guides and training updates from Canadian Red Cross certified instructors."
        }
      };
    }

    if (pageKey === 'policy') {
      return {
        hero: {
          eyebrow: "TRAINING POLICIES & TERMS",
          title: "Kanova Life Course Policies",
          subtitle: "Important information regarding registration, rescheduling, online course completion, attendance, and refunds."
        },
        refund: {
          title: "No Refund Policy",
          description: "Kanova Life maintains a strict no-refund policy, as significant preparation goes into planning each training session, reserving venues, and scheduling certified instructors. Once a booking is confirmed, course fees are non-refundable."
        },
        rescheduling: {
          title: "Rescheduling & Course Credit Policy (48 Hours Notice)",
          description: "If you need to change your training date, please contact us by email or phone at least 48 hours prior to your scheduled in-person session. With 48+ hours advance notice, we will be happy to reschedule you to another upcoming date or hold a course credit for you. Requests made within 48 hours of the session or no-shows are subject to a rebooking fee."
        },
        onlineCompletion: {
          title: "Blended Learning & Online Course Requirement",
          description: "For all Blended courses (such as Standard First Aid Blended, Emergency First Aid Blended, and CPR/AED Level C Blended), the self-paced online learning module must be 100% completed before attending your in-person classroom session. Participants who arrive without completing the online portion will not be permitted to join the classroom training and will need to reschedule."
        },
        attendance: {
          title: "Attendance, Certification & Privacy",
          description: "To receive your Canadian Red Cross certification (valid for 3 years for First Aid/CPR or 1 year for BLS), participants must achieve 100% attendance, demonstrate all required practical skills, and score at least 75% on the written evaluation. Personal registration information is used solely for course administration and Canadian Red Cross certification issuance."
        }
      };
    }

    if (pageKey === 'about') {
      return {
        hero: {
          eyebrow: "ABOUT KANOVA LIFE",
          title: "Because every life deserves a prepared community.",
          subtitle: "An emergency does not discriminate. It does not consider where you live, what you do, or how far you are from professional help. The knowledge and confidence to act in those critical moments should be within everyone's reach.\n\nThat belief is at the heart of Kanova Life."
        },
        story: {
          eyebrow: "OUR STORY",
          title: "Born in Northwestern Ontario",
          description: "Born in Northwestern Ontario, Kanova Life Safety & Training was established with a purpose that goes beyond conventional first aid education. We aspire to bridge the gap between the need for life-saving knowledge and the opportunity to acquire it, particularly in communities where distance and limited resources can stand in the way.\n\nWe believe that safety education is not a privilege reserved for those with convenient access to it, but an essential foundation for a stronger society."
        },
        purpose: {
          eyebrow: "OUR APPROACH",
          title: "Education with a Human Purpose",
          description: "Behind every participant is a story. A parent who wants to protect their family. A young person preparing for their first job. An employee looking out for their colleagues. A community member who wants to be there when someone needs help.\n\nAt Kanova Life, we recognize the significance of each of these journeys. Our commitment is to create a learning experience where knowledge becomes confidence, confidence becomes action, and action has the potential to preserve life.\n\nWe measure the value of our work not merely by the certificates earned, but by the preparedness individuals carry with them long after leaving our classroom."
        },
        north: {
          eyebrow: "NORTHWESTERN ONTARIO",
          title: "Rooted in the North. Committed to Everyone.",
          description: "Northwestern Ontario is defined by its remarkable geography, diverse cultures and resilient communities. Yet, its vast distances can present unique challenges in accessing essential services.\n\nOur ambition is to bring safety education closer to where people live and work, extending meaningful learning opportunities beyond urban boundaries while respecting the identity, culture and individual needs of every community we serve."
        },
        mission: {
          title: "Our Mission",
          description: "To make life-saving education accessible, meaningful and empowering, equipping individuals and communities with the competence and confidence to act when it matters most."
        },
        vision: {
          title: "Our Vision",
          description: "A future in which geography is no barrier to preparedness, knowledge inspires action, and every community has the opportunity to build a safer tomorrow."
        },
        values: {
          eyebrow: "OUR CORE VALUES",
          title: "What Defines Us",
          points: "Humanity before everything. Every life holds equal value.\nAccessibility without compromise. Distance should never determine opportunity.\nExcellence with integrity. Professionalism is a responsibility, not simply a promise.\nEducation with empathy. Every learner deserves patience, respect and encouragement.\nGrowth with purpose. Our success should contribute to the well-being of the communities we serve."
        },
        closing: {
          title: "More than training. A commitment to life.",
          description: "At Kanova Life, we may never witness the moment when someone uses the skills they learned with us. But knowing that our work could make a difference in a moment that matters is the very reason we do what we do.\n\nBecause somewhere, someday, what you learn today could mean everything to someone else.",
          buttonText: "Explore Our Courses →",
          buttonLink: "/courses"
        }
      };
    }

    if (pageKey === 'contact') {
      return {
        hero: {
          eyebrow: "GET IN TOUCH",
          title: "Contact Kanova Life",
          subtitle: "Have questions about our First Aid, CPR/AED, or group training programs? Reach out to our team and we will get back to you promptly."
        },
        phoneBox: {
          title: "Contact Number",
          description: "",
          subtitle: "Our business contact number"
        },
        emailBox: {
          title: "Email",
          description: "contact@kanovalife.ca",
          subtitle: "Send us your questions anytime"
        },
        form: {
          title: "Send Us a Message",
          subtitle: "Fill out the form below and your inquiry will be sent directly to our team at contact@kanovalife.ca.",
          buttonText: "Send Message →",
          description: "Thank you for contacting Kanova Life! Your inquiry has been received and forwarded to our team at contact@kanovalife.ca. We will get back to you shortly."
        }
      };
    }

    if (pageKey === 'feedback') {
      return {
        hero: {
          eyebrow: "YOUR VOICE MATTERS",
          title: "Share Your Training Feedback",
          subtitle: "We value your experience with Kanova Life Safety & Training. Please share your thoughts to help us continue serving our communities."
        },
        form: {
          title: "Course & Service Feedback Form",
          subtitle: "All feedback is reviewed directly by our team at feedback@kanovalife.ca.",
          buttonText: "Submit Feedback →",
          description: "Thank you for your feedback! Your response has been received by our team at feedback@kanovalife.ca. We truly appreciate you taking the time to help us improve."
        }
      };
    }

    return {};
  }

  async getBlogBySlug(slugOrId) {
    const blogs = await this.getBlogs();
    if (!blogs || !blogs.length) return null;
    const clean = (slugOrId || '').toLowerCase().trim();
    return blogs.find(b =>
      (b.slug && b.slug.toLowerCase() === clean) ||
      (b.id && b.id.toLowerCase() === clean) ||
      (b.title && b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === clean)
    ) || blogs[0];
  }

  getDefaultBlogs() {
    return [
      {
        id: "b1",
        title: "What to Expect at Your First Aid & CPR Course",
        slug: "what-to-expect-at-your-first-aid-and-cpr-course",
        category: "Training Tips",
        date: "November 20, 2026",
        author: "Kanova Life Instructors",
        readTime: "5 min read",
        imageUrl: "https://static.wixstatic.com/media/0ec70773d1ca4891a636a4623e110cc9.jpg",
        excerpt: "Never taken a Red Cross course before? Here is how a typical training day runs, from check-in to certification.",
        content: `Arriving for your first Canadian Red Cross First Aid & CPR/AED course can feel a little intimidating if you’ve never participated in emergency skills training before. At Kanova Life, our goal is to create a welcoming, practical, and highly supportive learning environment where you leave feeling confident and fully prepared to save a life.

### 1. Morning Check-In & Welcome
When you arrive at our community training center in Thunder Bay, Nipigon, or Terrace Bay, you'll be greeted by your certified Red Cross instructor. You'll sign in, receive your training workbook and reference materials, and get settled at your training station equipped with sanitized equipment.

### 2. Interactive Theory & Real-World Scenarios
Rather than boring lectures, our training uses multimedia presentations, discussion, and real-world Ontario workplace scenarios. You will explore emergency scene assessment, when and how to call 911, and how to protect yourself with personal protective equipment (PPE).

### 3. Hands-On CPR & AED Practice
Every participant practices directly on feedback-enabled adult, child, and infant manikins. You will master the rhythm and depth of 30 chest compressions and 2 rescue breaths, alongside automated external defibrillator (AED) operation.

### 4. Comprehensive First Aid Skills
In the afternoon, you will practice hands-on bandaging, wound packing, tourniquet application, splinting, and auto-injector (EpiPen) administration for severe allergic reactions.

### 5. Knowledge Verification & Digital Certification
At the end of the day, there is a simple multiple-choice knowledge assessment. Upon successful completion, your official 3-year Canadian Red Cross digital certificate will be issued to your email within 24-48 hours!`
      },
      {
        id: "b2",
        title: "When Should You Recertify Your First Aid?",
        slug: "when-should-you-recertify-your-first-aid",
        category: "Certification",
        date: "November 15, 2026",
        author: "Kanova Life Instructors",
        readTime: "4 min read",
        imageUrl: "https://static.wixstatic.com/media/2c3d7b_39839bc5388e4600b74859f9a2c7f3a1~mv2.jpg",
        excerpt: "Red Cross certifications last three years. Learn when a recert course is the right choice and how to plan ahead.",
        content: `Under Canadian Red Cross and Ontario WSIB guidelines, Standard (Intermediate) First Aid and CPR/AED certifications remain valid for up to 3 years. However, waiting until your certificate has completely expired can cost you extra time and money.

### Why Recertification Matters
Emergency response skills naturally degrade over time if you don't use them regularly. Recertification refreshes your muscle memory, updates you on any new clinical protocols (such as recent ILCOR guideline updates), and keeps you legally compliant in your workplace.

### The 1-Day Recertification Option vs Full Course
If your current Canadian Red Cross Intermediate (Standard) First Aid certificate has NOT expired, you are eligible to take a fast-tracked, 1-day recertification course. This saves you an entire training day and offers a discounted course fee ($130 instead of the full course fee).

### Important Rules for Recertification
- You must hold a valid, unexpired Canadian Red Cross certification on the day of the course.
- You cannot recertify a certificate that has already expired; once expired, WSIB regulations require completing the full course again.
- A recertification certificate cannot be recertified consecutively; your next renewal must be a full course.

### When Should You Book?
We strongly advise booking your recertification training at least 30 to 60 days before your certification's expiry date to ensure you secure an open seat before your workplace credentials lapse.`
      },
      {
        id: "b3",
        title: "5 CPR Steps Everyone Should Know",
        slug: "5-cpr-steps-everyone-should-know",
        category: "Safety",
        date: "November 10, 2026",
        author: "Kanova Life Instructors",
        readTime: "4 min read",
        imageUrl: "https://static.wixstatic.com/media/2c3d7b_82a57891a9bf4c1f938f772967e22bbc~mv2.jpg",
        excerpt: "Acting quickly in a cardiac emergency saves lives. A simple refresher on the essential steps you will master in class.",
        content: `Cardiac arrest can happen anywhere—at home, at work, or in public. When a person's heart stops beating, brain damage can begin in as little as 4 minutes, and survival chances drop by 10% for every minute without CPR. Here are the 5 vital steps taught in Canadian Red Cross courses:

Step 1: Check the Scene & Responsiveness Before rushing in, ensure the scene is safe for you. Tap the victim's shoulders firmly and shout loudly: 'Are you okay?'. Look for normal chest rise and fall for no more than 5 to 10 seconds.

Step 2: Call 911 & Request an AED If the person is unresponsive and not breathing normally, point directly at a specific bystander and say: 'You, call 911 and bring an AED!'. If you are alone, call 911 on speakerphone immediately.

Step 3: Position Your Hands in the Center of the Chest Place the heel of one hand in the center of the person's chest (lower half of the breastbone). Interlock the fingers of your other hand on top. Keep your arms straight and position your shoulders directly over your hands.

Step 4: Push Hard and Fast (100–120 Compressions Per Minute) Compress the chest at least 5 cm (2 inches) deep at a rate of 100 to 120 beats per minute (to the beat of 'Stayin' Alive'). Allow complete chest recoil between each push. If trained in rescue breaths, deliver 30 compressions followed by 2 breaths; if untrained, perform continuous hands-only CPR.

Step 5: Turn On the AED Immediately As soon as the Automated External Defibrillator arrives, turn it on and follow its clear voice prompts. Apply the electrode pads to the person's bare chest as shown on the diagrams, ensure no one is touching the person, and press the shock button if advised by the machine.

Taking an in-person first aid and CPR course gives you the hands-on muscle memory that makes these steps second nature in a real crisis.`
      }
    ];
  }

  getCategories(courses = [], categoryOverrides = null) {
    const baseCategories = [
      {
        id: "cat-intermediate",
        name: "Intermediate First Aid Courses",
        shortName: "Intermediate First Aid",
        note: "Formerly called Standard First Aid, but now officially renamed Intermediate First Aid by the Canadian Red Cross"
      },
      {
        id: "cat-basic",
        name: "Basic First Aid Courses",
        shortName: "Basic First Aid",
        note: "Formerly called Emergency First Aid, but now officially renamed Basic First Aid Courses by Canadian Red Cross"
      },
      {
        id: "cat-cpr",
        name: "CPR Courses",
        shortName: "CPR Courses"
      },
      {
        id: "cat-bls",
        name: "Basic Life Support (BLS) Courses",
        shortName: "Basic Life Support (BLS)",
        isComingSoon: true,
        badge: "Coming Soon",
        note: "Coming Soon — Registration opening soon for healthcare professionals"
      },
      {
        id: "cat-marine",
        name: "Marine First Aid Courses",
        shortName: "Marine First Aid"
      },
      {
        id: "cat-mask",
        name: "Mask Fit Testing",
        shortName: "Mask Fit Testing",
        isComingSoon: true,
        badge: "Coming Soon",
        note: "Coming Soon — Qualitative N95 & Respirator Fit Testing"
      },
      {
        id: "cat-childcare",
        name: "Child Care First Aid",
        shortName: "Child Care First Aid"
      }
    ];

    const result = [...baseCategories];
    const existingIds = new Set(baseCategories.map(c => c.id.toLowerCase().trim()));

    if (courses && courses.length) {
      courses.forEach(c => {
        let rawCat = (c.category || '').trim();
        let cleanCat = rawCat.replace(/\s*\(\s*coming\s*soon\s*\)/i, '').trim();
        let catId = (c.categoryId || '').trim().toLowerCase();
        if (!catId && cleanCat) {
          catId = 'cat-' + cleanCat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        }

        if (catId && !existingIds.has(catId)) {
          result.push({
            id: catId,
            name: cleanCat || rawCat,
            shortName: cleanCat || rawCat,
            note: c.categoryNote || '',
            isComingSoon: !!c.isComingSoon || rawCat.toLowerCase().includes('coming soon')
          });
          existingIds.add(catId);
        }
      });
    }

    if (Array.isArray(categoryOverrides) && categoryOverrides.length > 0) {
      const overrideMap = new Map();
      categoryOverrides.forEach((ov, idx) => {
        const key = (ov?.id || '').trim().toLowerCase();
        if (key) overrideMap.set(key, { ...ov, _order: Number(ov.order) || idx + 1 });
      });
      const merged = result.map((cat, idx) => {
        const ov = overrideMap.get(cat.id.toLowerCase());
        if (!ov) return { ...cat, _order: 100 + idx };
        return {
          ...cat,
          name: (ov.name || '').trim() || cat.name,
          shortName: (ov.shortName || '').trim() || cat.shortName,
          isComingSoon: typeof ov.isComingSoon === 'boolean' ? ov.isComingSoon : Boolean(cat.isComingSoon),
          note: ov.note !== undefined ? ov.note : (cat.note || ''),
          _order: ov._order
        };
      });
      merged.sort((a, b) => a._order - b._order);
      return merged.map(({ _order, ...rest }) => rest);
    }

    return result;
  }

  getFaqCategories(faqs = [], categoryOverrides = null) {
    const rawCats = [];
    const seenRaw = new Set();

    (faqs || []).forEach((f) => {
      const cat = (f?.category || '').trim();
      const lower = cat.toLowerCase();
      if (cat && lower !== 'general' && !seenRaw.has(lower)) {
        seenRaw.add(lower);
        rawCats.push(cat);
      }
    });

    const result = [];
    const coveredLower = new Set();

    if (Array.isArray(categoryOverrides) && categoryOverrides.length > 0) {
      const sortedOverrides = [...categoryOverrides]
        .map((ov, idx) => ({
          key: (ov?.key || ov?.label || '').trim(),
          label: (ov?.label || ov?.key || '').trim(),
          order: Number(ov?.order) || idx + 1
        }))
        .filter((ov) => ov.key && ov.label)
        .sort((a, b) => a.order - b.order);

      sortedOverrides.forEach((ov) => {
        const keyLower = ov.key.toLowerCase();
        const labelLower = ov.label.toLowerCase();
        if (seenRaw.has(keyLower) || seenRaw.has(labelLower)) {
          result.push({ key: ov.key, label: ov.label, order: result.length + 1 });
          coveredLower.add(keyLower);
          coveredLower.add(labelLower);
        }
      });
    }

    rawCats.forEach((cat) => {
      const lower = cat.toLowerCase();
      if (!coveredLower.has(lower)) {
        coveredLower.add(lower);
        result.push({ key: cat, label: cat, order: result.length + 1 });
      }
    });

    return result;
  }

  getDefaultCourses() {
    return [
      // 1. Standard First Aid Courses (Intermediate First Aid)
      {
        id: "c-ifa-blended",
        aliasId: "c2",
        categoryId: "cat-intermediate",
        category: "Standard First Aid Courses (Intermediate First Aid)",
        categoryNote: "Standard First Aid — officially designated Intermediate First Aid by the Canadian Red Cross",
        title: "Standard First Aid CPR/AED Level C Blended (Intermediate First Aid)",
        name: "Standard First Aid CPR/AED Level C Blended (Intermediate First Aid)",
        slug: "intermediate-first-aid-cpr-aed-level-c-blended",
        price: 145,
        imageUrl: "/images/course-2.jpg",
        duration: "16 hours (8 online & 8 in-class)",
        onlineHours: "4-8 hours",
        inPersonHours: "8 hours (1 Day)",
        format: "Blended (Online + In-Class)",
        certification: "3-Year WSIB Recognized",
        badge: "Blended",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Comprehensive Canadian Red Cross Standard First Aid (Intermediate First Aid) training combining self-paced online theory and hands-on in-person skills."
      },
      {
        id: "c-ifa-recert",
        aliasId: "c1",
        categoryId: "cat-intermediate",
        category: "Standard First Aid Courses (Intermediate First Aid)",
        categoryNote: "Standard First Aid — officially designated Intermediate First Aid by the Canadian Red Cross",
        title: "Standard (Intermediate) First Aid CPR/AED Level C Recertification",
        name: "Standard (Intermediate) First Aid CPR/AED Level C Recertification",
        slug: "intermediate-first-aid-cpr-aed-level-c-recertification",
        price: 110,
        imageUrl: "/images/course-1.jpg",
        duration: "1 Day (6-8 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "6-8 hours (1 Day)",
        format: "In-Person Classroom",
        certification: "3-Year WSIB Recognized",
        badge: "Recertification",
        isComingSoon: false,
        prerequisites: "Must hold a current, unexpired Canadian Red Cross Standard First Aid (Intermediate First Aid) CPR/AED Level C certificate on the date of training.",
        description: "Canadian Red Cross Standard First Aid (Intermediate First Aid) Recertification course for individuals renewing valid credentials."
      },
      {
        id: "c-ifa-2day",
        aliasId: "c3",
        categoryId: "cat-intermediate",
        category: "Standard First Aid Courses (Intermediate First Aid)",
        categoryNote: "Standard First Aid — officially designated Intermediate First Aid by the Canadian Red Cross",
        title: "Standard First Aid CPR/AED Level C (2 Day) (Intermediate First Aid)",
        name: "Standard First Aid CPR/AED Level C (2 Day) (Intermediate First Aid)",
        slug: "intermediate-first-aid-cpr-aed-level-c-2-day",
        price: 165,
        imageUrl: "/images/course-3.jpg",
        duration: "2 Days (14-16 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "14-16 hours (2 Days)",
        format: "In-Person Classroom",
        certification: "3-Year WSIB Recognized",
        badge: "2-Day In-Person",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Comprehensive two-day Canadian Red Cross Standard First Aid (Intermediate First Aid) certification covering first aid, CPR/AED protocols, and workplace emergency response."
      },

      // 2. Emergency First Aid Courses (Basic First Aid)
      {
        id: "c-bfa-blended",
        aliasId: "c5",
        categoryId: "cat-basic",
        category: "Emergency First Aid Courses (Basic First Aid)",
        categoryNote: "Emergency First Aid — officially designated Basic First Aid by the Canadian Red Cross",
        title: "Emergency First Aid CPR/AED Level C Blended (Basic First Aid)",
        name: "Emergency First Aid CPR/AED Level C Blended (Basic First Aid)",
        slug: "basic-first-aid-cpr-aed-level-c-blended",
        price: 105,
        imageUrl: "/images/course-5.jpg",
        duration: "8 hours (4 online & 4 in-class)",
        onlineHours: "4-6 hours",
        inPersonHours: "4 hours (Half Day)",
        format: "Blended (Online + In-Class)",
        certification: "3-Year WSIB Recognized",
        badge: "Blended",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Flexible Emergency First Aid (Basic First Aid) and CPR Level C training with online modules and an in-person practical skills session."
      },
      {
        id: "c-bfa-1day",
        aliasId: "c4",
        categoryId: "cat-basic",
        category: "Emergency First Aid Courses (Basic First Aid)",
        categoryNote: "Emergency First Aid — officially designated Basic First Aid by the Canadian Red Cross",
        title: "Emergency (Basic) First Aid CPR/AED Level C (Full Day)",
        name: "Emergency (Basic) First Aid CPR/AED Level C (Full Day)",
        slug: "basic-first-aid-cpr-aed-level-c-1-day",
        price: 115,
        imageUrl: "/images/course-4.jpg",
        duration: "1 Day (6.5-8 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "6.5-8 hours (1 Day)",
        format: "In-Person Classroom",
        certification: "3-Year WSIB Recognized",
        badge: "1-Day In-Person",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Practical one-day Emergency First Aid (Basic First Aid) course covering essential life-saving first aid skills and CPR/AED for workplace compliance."
      },

      // 3. CPR Courses
      {
        id: "c-cpr-blended",
        categoryId: "cat-cpr",
        category: "CPR Courses",
        categoryNote: "",
        title: "CPR/AED Level C Blended",
        name: "CPR/AED Level C Blended",
        slug: "cpr-aed-level-c-blended",
        price: 75,
        imageUrl: "/images/course-1.jpg",
        duration: "Online Theory + 2 hrs In-Class",
        onlineHours: "2-4 hours",
        inPersonHours: "2 hours (In-Class)",
        format: "Blended (Online + In-Class)",
        certification: "3-Year WSIB Recognized",
        badge: "Blended",
        isComingSoon: false,
        prerequisites: "None.",
        description: "CPR and AED Level C covering adult, child, and infant resuscitation skills and choking relief protocols."
      },
      {
        id: "c-cpr-recert",
        categoryId: "cat-cpr",
        category: "CPR Courses",
        categoryNote: "",
        title: "CPR/AED Level C Recertification",
        name: "CPR/AED Level C Recertification",
        slug: "cpr-aed-level-c-recertification",
        price: 60,
        imageUrl: "/images/course-2.jpg",
        duration: "Half Day (4 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "4 hours (Half Day)",
        format: "In-Person Classroom",
        certification: "3-Year WSIB Recognized",
        badge: "Recertification",
        isComingSoon: false,
        prerequisites: "Must hold a current, unexpired Canadian Red Cross CPR/AED Level C certificate on the date of training.",
        description: "Renew your CPR/AED Level C certification with this practical refresher and skills verification session."
      },

      // 4. Basic Life Support (BLS) Courses (coming soon)
      {
        id: "c-bls-hcp",
        categoryId: "cat-bls",
        category: "Basic Life Support (BLS) Courses (coming soon)",
        categoryNote: "Registration opening soon for healthcare professionals",
        isComingSoon: true,
        title: "Basic Life Support (CPR-HCP)",
        name: "Basic Life Support (CPR-HCP)",
        slug: "basic-life-support-cpr-hcp",
        price: 85,
        imageUrl: "/images/course-3.jpg",
        duration: "4-5 hrs In-Person",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "4-5 hours (In-Person)",
        format: "Healthcare Professional",
        certification: "1-Year Certification",
        badge: "Coming Soon",
        prerequisites: "None.",
        description: "High-performance resuscitation training designed for healthcare professionals, nurses, paramedics, and first responders."
      },
      {
        id: "c-bls-recert",
        categoryId: "cat-bls",
        category: "Basic Life Support (BLS) Courses (coming soon)",
        categoryNote: "Registration opening soon for healthcare professionals",
        isComingSoon: true,
        title: "Basic Life Support (CPR-HCP) Recertification",
        name: "Basic Life Support (CPR-HCP) Recertification",
        slug: "basic-life-support-cpr-hcp-recertification",
        price: 65,
        imageUrl: "/images/course-4.jpg",
        duration: "2-3 hrs In-Person",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "2-3 hours (In-Person)",
        format: "Healthcare Professional",
        certification: "1-Year Recertification",
        badge: "Coming Soon",
        prerequisites: "Must hold a current, unexpired Basic Life Support (BLS / CPR-HCP) certificate on the date of training.",
        description: "Annual BLS recertification course for practicing medical and healthcare professionals."
      },

      // 5. Marine First Aid Courses
      {
        id: "c-marine-2day",
        aliasId: "c7",
        categoryId: "cat-marine",
        category: "Marine First Aid Courses",
        categoryNote: "",
        title: "Marine Basic First Aid CPR/AED Level C (2 Day)",
        name: "Marine Basic First Aid CPR/AED Level C (2 Day)",
        slug: "marine-basic-first-aid-cpr-aed-level-c-2-day",
        price: 185,
        imageUrl: "/images/course-7.jpg",
        duration: "2 Days (16 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "16 hours (2 Days)",
        format: "In-Person Maritime",
        certification: "Transport Canada Approved",
        badge: "2-Day Maritime",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Transport Canada-approved first aid training for mariners, boat crews, and commercial fishing vessels."
      },

      // 6. Mask Fit Testing (coming soon)
      {
        id: "c-mask-n95",
        categoryId: "cat-mask",
        category: "Mask Fit Testing (coming soon)",
        categoryNote: "Qualitative N95 & Respirator Fit Testing",
        isComingSoon: true,
        title: "Mask Fit Testing - N95",
        name: "Mask Fit Testing - N95",
        slug: "n95-mask-fit-testing-qualitative",
        price: 50,
        imageUrl: "/images/course-5.jpg",
        duration: "20-30 mins",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "20-30 mins (In-Person)",
        format: "Qualitative Fit Test",
        certification: "CSA Standard Z94.4",
        badge: "Coming Soon",
        prerequisites: "None.",
        description: "Qualitative fit testing using Bitrex or Saccharin to ensure a safe, hermetic seal for N95 particulate respirators."
      },
      {
        id: "c-mask-halfface",
        categoryId: "cat-mask",
        category: "Mask Fit Testing (coming soon)",
        categoryNote: "Qualitative N95 & Respirator Fit Testing",
        isComingSoon: true,
        title: "Half-Face Respirator Fit Testing (Qualitative)",
        name: "Half-Face Respirator Fit Testing (Qualitative)",
        slug: "half-face-respirator-fit-testing-qualitative",
        price: 60,
        imageUrl: "/images/course-6.jpg",
        duration: "30 mins",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "30 mins (In-Person)",
        format: "Qualitative Fit Test",
        certification: "CSA Standard Z94.4",
        badge: "Coming Soon",
        prerequisites: "None.",
        description: "Mandatory workplace safety fit test for half-face elastomeric respirators in industrial and healthcare settings."
      },
      {
        id: "c-mask-fullface",
        categoryId: "cat-mask",
        category: "Mask Fit Testing (coming soon)",
        categoryNote: "Qualitative N95 & Respirator Fit Testing",
        isComingSoon: true,
        title: "Full-Face Respirator Fit Testing (Qualitative)",
        name: "Full-Face Respirator Fit Testing (Qualitative)",
        slug: "full-face-respirator-fit-testing-qualitative",
        price: 70,
        imageUrl: "/images/course-7.jpg",
        duration: "30-45 mins",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "30-45 mins (In-Person)",
        format: "Qualitative Fit Test",
        certification: "CSA Standard Z94.4",
        badge: "Coming Soon",
        prerequisites: "None.",
        description: "Professional qualitative fit testing for full-facepiece respiratory protection equipment."
      },

      // 7. Child Care First Aid
      {
        id: "c-childcare-2day",
        aliasId: "c6",
        categoryId: "cat-childcare",
        category: "Child Care First Aid",
        categoryNote: "",
        title: "Standard Child Care First Aid CPR/AED Level B (2-Day In-Person)",
        name: "Standard Child Care First Aid CPR/AED Level B (2-Day In-Person)",
        slug: "standard-child-care-first-aid-cpr-aed-level-b-2-day",
        price: 155,
        imageUrl: "/images/course-6.jpg",
        duration: "2 Days (14-16 hrs)",
        onlineHours: "0 hours (In-Person Only)",
        inPersonHours: "14-16 hours (2 Days)",
        format: "In-Person Classroom",
        certification: "3-Year WSIB & Child Care Recognized",
        badge: "2-Day Child Care",
        isComingSoon: false,
        prerequisites: "None.",
        description: "Specialized Canadian Red Cross first aid training designed for daycare educators, school staff, and childcare providers."
      }
    ];
  }
  getCourseCollectionId(courseOrId) {
    if (!courseOrId) return null;
    if (typeof courseOrId === 'object' && courseOrId.scheduleCollectionId) {
      return courseOrId.scheduleCollectionId;
    }
    const map = {
      'f2a37066-3b9d-4435-9e12-b7138fe9259f': 'Course_IFA_Blended',
      'intermediate-first-aid-cpr-aed-level-c-blended': 'Course_IFA_Blended',
      'c-ifa-blended': 'Course_IFA_Blended',
      'c2': 'Course_IFA_Blended',
      '029c8d61-cc0d-4749-81b9-05ca2e8655a9': 'Course_IFA_Recert',
      'intermediate-first-aid-cpr-aed-level-c-recertification': 'Course_IFA_Recert',
      'c-ifa-recert': 'Course_IFA_Recert',
      'c1': 'Course_IFA_Recert',
      '2d98266f-a8de-4bd7-952a-497d8b548ef2': 'Course_IFA_2Day',
      'intermediate-first-aid-cpr-aed-level-c-2-day': 'Course_IFA_2Day',
      'c-ifa-2day': 'Course_IFA_2Day',
      'c3': 'Course_IFA_2Day',
      '6b41f432-1b39-429e-ae6c-da5458ad7c3c': 'Course_BFA_Blended',
      'basic-first-aid-cpr-aed-level-c-blended': 'Course_BFA_Blended',
      'c-bfa-blended': 'Course_BFA_Blended',
      'c5': 'Course_BFA_Blended',
      '62648b60-1657-46a5-a621-3ab6b364a653': 'Course_BFA_1Day',
      'basic-first-aid-cpr-aed-level-c-1-day': 'Course_BFA_1Day',
      'c-bfa-1day': 'Course_BFA_1Day',
      'c4': 'Course_BFA_1Day',
      '45b703d3-76c3-4ca6-80e2-de1c28725b53': 'Course_CPR_Blended',
      'cpr-aed-level-c-blended': 'Course_CPR_Blended',
      'c-cpr-blended': 'Course_CPR_Blended',
      '6913d816-9c99-448d-a431-e871a0642d7a': 'Course_CPR_Recert',
      'cpr-aed-level-c-recertification': 'Course_CPR_Recert',
      'c-cpr-recert': 'Course_CPR_Recert',
      '44588915-1626-4eab-ab08-817edf878806': 'Course_BLS_HCP',
      'basic-life-support-cpr-hcp': 'Course_BLS_HCP',
      'c-bls-hcp': 'Course_BLS_HCP',
      'd1524e38-add1-42f0-859e-56f8aa715cd8': 'Course_BLS_Recert',
      'basic-life-support-cpr-hcp-recertification': 'Course_BLS_Recert',
      'c-bls-recert': 'Course_BLS_Recert',
      'd14ae4a9-8d12-49f0-a39f-f487dc2814c9': 'Course_Marine_2Day',
      'marine-basic-first-aid-cpr-aed-level-c-2-day': 'Course_Marine_2Day',
      'c-marine-2day': 'Course_Marine_2Day',
      'c7': 'Course_Marine_2Day',
      '1f36e1fd-18d0-45ab-a20b-ff94cc88a529': 'Course_Mask_N95',
      'n95-mask-fit-testing-qualitative': 'Course_Mask_N95',
      'c-mask-n95': 'Course_Mask_N95',
      '5925cfc0-0226-4cd5-b695-94ebc15ac8bd': 'Course_Mask_HalfFace',
      'half-face-respirator-fit-testing-qualitative': 'Course_Mask_HalfFace',
      'c-mask-halfface': 'Course_Mask_HalfFace',
      '22b41511-bc5a-4c82-8240-70b78a8ee684': 'Course_Mask_FullFace',
      'full-face-respirator-fit-testing-qualitative': 'Course_Mask_FullFace',
      'c-mask-fullface': 'Course_Mask_FullFace',
      '3b3c2fd5-c621-4551-adce-b79e3d92915b': 'Course_ChildCare_2Day',
      'standard-child-care-first-aid-cpr-aed-level-b-2-day': 'Course_ChildCare_2Day',
      'c-childcare-2day': 'Course_ChildCare_2Day',
      'c6': 'Course_ChildCare_2Day'
    };
    const keys = typeof courseOrId === 'string'
      ? [courseOrId]
      : [courseOrId._id, courseOrId.id, courseOrId.slug, courseOrId.aliasId];
    for (const k of keys) {
      if (k && map[String(k).toLowerCase().trim()]) {
        return map[String(k).toLowerCase().trim()];
      }
    }
    return null;
  }

  getMemberSession() {
    try {
      const token = sessionStorage.getItem('wix_member_token');
      const exp = parseInt(sessionStorage.getItem('wix_member_exp') || '0', 10);
      const email = sessionStorage.getItem('wix_member_email') || '';
      if (token && exp > Date.now() + 60000 && email) {
        return { token, email };
      }
    } catch {}
    return null;
  }

  logoutMember() {
    try {
      sessionStorage.removeItem('wix_member_token');
      sessionStorage.removeItem('wix_member_exp');
      sessionStorage.removeItem('wix_member_email');
    } catch {}
  }

  async loginMember(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const allowedAdmins = ['cms.scaleup@gmail.com', 'kamalak8898@gmail.com'];
    if (!allowedAdmins.includes(cleanEmail)) {
      throw new Error('Access denied: only authorized admin accounts can sign in.');
    }
    const loginRes = await this.fetchApi('/_api/iam/authentication/v2/login', {
      method: 'POST',
      body: JSON.stringify({
        login_id: { email: cleanEmail },
        password
      })
    });
    const loginData = await loginRes.json().catch(() => ({}));
    if (!loginRes.ok || loginData.state !== 'SUCCESS' || !loginData.sessionToken) {
      const msg = loginData?.message || loginData?.details?.applicationError?.description || 'Invalid email or password.';
      throw new Error(msg);
    }

    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    const toBase64Url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const codeVerifier = toBase64Url(randomBytes);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
    const codeChallenge = toBase64Url(digest);
    const state = toBase64Url(crypto.getRandomValues(new Uint8Array(16)));

    const redirRes = await this.fetchApi('/_api/redirects-api/v1/redirect-session', {
      method: 'POST',
      body: JSON.stringify({
        auth: {
          authRequest: {
            clientId: WIX_CONFIG.clientId,
            codeChallenge,
            codeChallengeMethod: 'S256',
            responseMode: 'web_message',
            responseType: 'code',
            scope: 'offline_access',
            state,
            sessionToken: loginData.sessionToken
          }
        }
      })
    });
    const redirData = await redirRes.json().catch(() => ({}));
    const authUrl = redirData?.redirectSession?.fullUrl;
    if (!redirRes.ok || !authUrl) {
      throw new Error(redirData?.message || 'Failed to start member authorization session.');
    }

    const code = await new Promise((resolve, reject) => {
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('Member authorization timed out.'));
      }, 15000);
      const onMessage = (event) => {
        const payload = event.data;
        if (payload && payload.state === state && payload.code) {
          cleanup();
          resolve(payload.code);
        } else if (payload && payload.state === state && payload.error) {
          cleanup();
          reject(new Error(payload.errorDescription || payload.error));
        }
      };
      const cleanup = () => {
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      };
      window.addEventListener('message', onMessage);
      iframe.src = authUrl;
      document.body.appendChild(iframe);
    });

    const tokenRes = await fetch(`${WIX_CONFIG.apiBase}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: WIX_CONFIG.clientId,
        grantType: 'authorization_code',
        code,
        codeVerifier
      })
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData?.error_description || 'Failed to obtain member access token.');
    }
    const expiresAt = Date.now() + ((tokenData.expires_in || 14400) * 1000);
    sessionStorage.setItem('wix_member_token', tokenData.access_token);
    sessionStorage.setItem('wix_member_exp', expiresAt.toString());
    sessionStorage.setItem('wix_member_email', cleanEmail);
    return { token: tokenData.access_token, email: cleanEmail };
  }

  async sendPasswordResetEmail(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const allowedAdmins = ['cms.scaleup@gmail.com', 'kamalak8898@gmail.com'];
    if (!allowedAdmins.includes(cleanEmail)) {
      throw new Error('Access denied: only authorized admin accounts can request a password reset.');
    }
    const origin = (typeof window !== 'undefined' && window.location && window.location.origin)
      ? window.location.origin
      : 'https://kanovalife.ca';
    const res = await this.fetchApi('/_api/iam/recovery/v1/send-email', {
      method: 'POST',
      body: JSON.stringify({
        email: cleanEmail,
        redirect: {
          url: `${origin}/schedule-manager`,
          clientId: WIX_CONFIG.clientId
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || data?.details?.applicationError?.description || 'Failed to send password reset email.');
    }
    return true;
  }

  async fetchMemberApi(endpoint, options = {}) {
    const session = this.getMemberSession();
    if (!session) throw new Error('Admin login required.');
    const authHeader = session.token.startsWith('Bearer ') ? session.token : `Bearer ${session.token}`;
    return fetch(`${WIX_CONFIG.apiBase}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'wix-site-id': WIX_CONFIG.siteId,
        ...(options.headers || {})
      }
    });
  }

  async getScheduledDates() {
    try {
      const all = [];
      let offset = 0;
      const limit = 100;
      while (offset < 2000) {
        const res = await this.fetchApi('/wix-data/v2/items/query', {
          method: 'POST',
          body: JSON.stringify({
            dataCollectionId: 'ScheduledDates',
            query: {
              sort: [{ fieldName: 'dateKey', order: 'ASC' }],
              paging: { limit, offset }
            }
          })
        });
        if (!res.ok) break;
        const data = await res.json();
        const items = data?.dataItems || [];
        all.push(...items.map(item => ({ id: item.id, ...item.data })));
        if (items.length < limit) break;
        offset += limit;
      }
      return all;
    } catch {
      return [];
    }
  }

  async getCourseSchedules(courseOrCollectionId) {
    const colId = (typeof courseOrCollectionId === 'string' && courseOrCollectionId.startsWith('Course_'))
      ? courseOrCollectionId
      : this.getCourseCollectionId(courseOrCollectionId);
    if (!colId) return [];
    try {
      const res = await this.fetchApi('/wix-data/v2/items/query', {
        method: 'POST',
        body: JSON.stringify({
          dataCollectionId: colId,
          query: { sort: [{ fieldName: 'dateKey', order: 'ASC' }], paging: { limit: 100 } }
        })
      });
      if (!res.ok) return [];
      const data = await res.json();
      return (data.dataItems || []).map(item => ({ id: item.id, collectionId: colId, ...item.data }));
    } catch {
      return [];
    }
  }

  async addCourseSchedule({ course, dateKey, displayDate, sessionTime, city, venue, maxParticipants }) {
    const colId = this.getCourseCollectionId(course);
    if (!colId) throw new Error('Selected course does not have a schedule collection.');
    const norm = (v) => (v || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const existingAll = await this.getScheduledDates();
    const sameDateItems = existingAll.filter(d => (d.dateKey || '').trim() === dateKey.trim());

    const duplicateCourse = sameDateItems.find(d =>
      d.courseCollectionId === colId ||
      String(d.courseId || '').toLowerCase() === String(course._id || course.id || '').toLowerCase()
    );
    if (duplicateCourse) {
      throw new Error(`"${course.title || course.name}" is already scheduled on ${duplicateCourse.displayDate || dateKey} at ${duplicateCourse.venue} (${duplicateCourse.city}).`);
    }

    const venueConflict = sameDateItems.find(d => norm(d.venue) !== norm(venue) || norm(d.city) !== norm(city));
    if (venueConflict) {
      throw new Error(`Venue conflict: "${venueConflict.courseTitle}" is already scheduled on ${venueConflict.displayDate || dateKey} at ${venueConflict.venue} (${venueConflict.city}). Multiple courses on the same day must use the same venue.`);
    }

    const dailyCapacity = sameDateItems.length > 0
      ? (Number(sameDateItems[0].maxParticipants) || 18)
      : (Number(maxParticipants) || 18);

    const lockPayload = {
      dateKey,
      displayDate,
      sessionTime,
      courseId: course._id || course.id,
      courseCollectionId: colId,
      courseTitle: course.title || course.name,
      city,
      venue,
      maxParticipants: dailyCapacity,
      isActive: true
    };

    const lockRes = await this.fetchMemberApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({ dataCollectionId: 'ScheduledDates', dataItem: { data: lockPayload } })
    });
    const lockData = await lockRes.json().catch(() => ({}));
    if (!lockRes.ok || !lockData?.dataItem?.id) {
      throw new Error(lockData?.message || 'Unable to save this course schedule to ScheduledDates.');
    }

    const courseItemRes = await this.fetchMemberApi('/wix-data/v2/items', {
      method: 'POST',
      body: JSON.stringify({
        dataCollectionId: colId,
        dataItem: {
          data: {
            dateKey,
            displayDate,
            sessionTime,
            city,
            venue,
            maxParticipants: dailyCapacity,
            isActive: true
          }
        }
      })
    });
    const courseItemData = await courseItemRes.json().catch(() => ({}));
    if (!courseItemRes.ok || !courseItemData?.dataItem?.id) {
      await this.fetchMemberApi(`/wix-data/v2/items/${lockData.dataItem.id}?dataCollectionId=ScheduledDates`, { method: 'DELETE' }).catch(() => {});
      throw new Error(courseItemData?.message || 'Failed to save schedule to the course collection.');
    }

    return {
      lockId: lockData.dataItem.id,
      courseItemId: courseItemData.dataItem.id,
      collectionId: colId,
      dailyCapacity
    };
  }

  async deleteCourseSchedule({ collectionId, courseItemId, dateKey, lockId, courseId }) {
    if (collectionId && courseItemId) {
      const delCourseRes = await this.fetchMemberApi(`/wix-data/v2/items/${courseItemId}?dataCollectionId=${encodeURIComponent(collectionId)}`, {
        method: 'DELETE'
      });
      if (!delCourseRes.ok && delCourseRes.status !== 404) {
        const errData = await delCourseRes.json().catch(() => ({}));
        throw new Error(errData?.message || `Failed to delete item from course collection (${delCourseRes.status}).`);
      }
    } else if (collectionId && dateKey) {
      const courseItems = await this.getCourseSchedules(collectionId);
      const matchingCourseItems = courseItems.filter(it => (it.dateKey || '').trim() === dateKey.trim());
      for (const it of matchingCourseItems) {
        const delCourseRes = await this.fetchMemberApi(`/wix-data/v2/items/${it.id}?dataCollectionId=${encodeURIComponent(collectionId)}`, {
          method: 'DELETE'
        });
        if (!delCourseRes.ok && delCourseRes.status !== 404) {
          const errData = await delCourseRes.json().catch(() => ({}));
          throw new Error(errData?.message || `Failed to delete item from ${collectionId} (${delCourseRes.status}).`);
        }
      }
    }

    const lockIdsToDelete = new Set();
    if (lockId) lockIdsToDelete.add(lockId);
    if (dateKey) {
      const allLocks = await this.getScheduledDates();
      const matching = allLocks.filter(d =>
        (d.dateKey || '').trim() === dateKey.trim() &&
        (
          !collectionId ||
          !d.courseCollectionId ||
          d.courseCollectionId === collectionId ||
          (courseId && String(d.courseId || '').toLowerCase() === String(courseId).toLowerCase())
        )
      );
      for (const m of matching) {
        lockIdsToDelete.add(m.id);
      }
    }

    for (const idToDelete of lockIdsToDelete) {
      const delLockRes = await this.fetchMemberApi(`/wix-data/v2/items/${idToDelete}?dataCollectionId=ScheduledDates`, { method: 'DELETE' });
      if (!delLockRes.ok && delLockRes.status !== 404) {
        const errData = await delLockRes.json().catch(() => ({}));
        throw new Error(errData?.message || `Failed to remove schedule from ScheduledDates (${delLockRes.status}).`);
      }
    }
    return true;
  }

  async updateLocationEmail(locationId, { address, emailSubject, emailBody }) {
    const res = await this.fetchMemberApi(`/wix-data/v2/items/${locationId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        dataCollectionId: 'Locations',
        patch: {
          dataItemId: locationId,
          fieldModifications: [
            { fieldPath: 'address', action: 'SET_FIELD', setFieldOptions: { value: address } },
            { fieldPath: 'emailSubject', action: 'SET_FIELD', setFieldOptions: { value: emailSubject } },
            { fieldPath: 'emailBody', action: 'SET_FIELD', setFieldOptions: { value: emailBody } }
          ]
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Failed to update location email template.');
    return data;
  }

  async updateBookingStatus(bookingId, fields) {
    const fieldModifications = Object.entries(fields).map(([fieldPath, value]) => ({
      fieldPath,
      action: 'SET_FIELD',
      setFieldOptions: { value }
    }));
    const res = await this.fetchApi(`/wix-data/v2/items/${bookingId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        dataCollectionId: 'Bookings',
        patch: { dataItemId: bookingId, fieldModifications }
      })
    });
    return res.ok;
  }

  parseSectionJson(val, fallback = {}) {
    if (!val) return fallback;
    if (typeof val === 'object') return val;
    try {
      const parsed = JSON.parse(val);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  async upsertPageContentSection(pageKey, sectionKey, fields, existingId = null) {
    const cleanData = {
      pageKey,
      sectionKey,
      eyebrow: fields.eyebrow ?? '',
      badge: fields.badge ?? '',
      title: fields.title ?? '',
      subtitle: fields.subtitle ?? '',
      description: fields.description ?? '',
      imageUrl: fields.imageUrl ?? '',
      buttonText: fields.buttonText ?? '',
      buttonLink: fields.buttonLink ?? '',
      points: fields.points ?? ''
    };
    const isUpdate = Boolean(existingId && !String(existingId).startsWith('default-'));
    const endpoint = isUpdate ? `/wix-data/v2/items/${existingId}` : '/wix-data/v2/items';
    const method = isUpdate ? 'PUT' : 'POST';
    const res = await this.fetchMemberApi(endpoint, {
      method,
      body: JSON.stringify({
        dataCollectionId: 'PageContent',
        dataItem: {
          ...(isUpdate ? { id: existingId } : {}),
          data: cleanData
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || `Failed to save ${sectionKey} section.`);
    return data?.dataItem || { id: existingId, data: cleanData };
  }

  async saveHomeHighlight(item) {
    const isUpdate = Boolean(item.id && !String(item.id).startsWith('hh-'));
    const cleanData = {
      title: (item.title || '').trim(),
      description: (item.description || '').trim(),
      imageUrl: (item.imageUrl || '').trim(),
      order: Number(item.order) || 1
    };
    const endpoint = isUpdate ? `/wix-data/v2/items/${item.id}` : '/wix-data/v2/items';
    const method = isUpdate ? 'PUT' : 'POST';
    const res = await this.fetchMemberApi(endpoint, {
      method,
      body: JSON.stringify({
        dataCollectionId: 'HomeHighlights',
        dataItem: {
          ...(isUpdate ? { id: item.id } : {}),
          data: cleanData
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Failed to save highlight card.');
    return data?.dataItem;
  }

  async deleteHomeHighlight(id) {
    const res = await this.fetchMemberApi(`/wix-data/v2/items/${id}?dataCollectionId=HomeHighlights`, {
      method: 'DELETE'
    });
    if (!res.ok && res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || 'Failed to delete highlight card.');
    }
    return true;
  }

  /**
   * Upload an image file from the user's computer directly to Wix Media Manager
   * and return the permanent static.wixstatic.com URL.
   */
  async uploadMediaFile(file) {
    if (!file) throw new Error('No file selected.');
    const mimeType = file.type || 'image/png';
    if (!mimeType.startsWith('image/')) {
      throw new Error('Please choose an image file (PNG, JPG, WebP, etc.).');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Image must be smaller than 10 MB.');
    }

    const safeName = (file.name || 'upload.png').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 200);
    const session = this.getMemberSession();
    let token = session?.accessToken || (await this.getToken());

    let urlRes = await fetch(`${WIX_CONFIG.apiBase}/form-submission-service/v4/submissions/media-upload-url`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        formId: '00000000-0000-0000-0000-000000000000',
        mimeType,
        filename: safeName
      })
    });

    if (urlRes.status === 401 || urlRes.status === 403) {
      token = await this.getToken();
      urlRes = await fetch(`${WIX_CONFIG.apiBase}/form-submission-service/v4/submissions/media-upload-url`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          formId: '00000000-0000-0000-0000-000000000000',
          mimeType,
          filename: safeName
        })
      });
    }

    const urlData = await urlRes.json().catch(() => ({}));
    if (!urlRes.ok || !urlData?.uploadUrl) {
      throw new Error(urlData?.message || 'Failed to get Wix Media upload URL.');
    }

    const uploadTarget = `${urlData.uploadUrl}${urlData.uploadUrl.includes('?') ? '&' : '?'}filename=${encodeURIComponent(safeName)}`;
    const putRes = await fetch(uploadTarget, {
      method: 'PUT',
      headers: { 'Content-Type': mimeType },
      body: file
    });
    const putData = await putRes.json().catch(() => ({}));
    if (!putRes.ok) {
      throw new Error(putData?.message || 'Failed to upload image to Wix Media.');
    }

    const mediaUrl = putData?.file?.url || putData?.file?.thumbnailUrl;
    if (!mediaUrl) {
      throw new Error('Wix Media did not return an image URL.');
    }
    return mediaUrl;
  }

  async saveFAQ(item) {
    const isUpdate = Boolean(item.id && !String(item.id).startsWith('faq-'));
    const cleanData = {
      question: (item.q || item.question || '').trim(),
      answer: (item.a || item.answer || '').trim(),
      category: (item.category || 'General').trim(),
      order: Number(item.order) || 1
    };
    const endpoint = isUpdate ? `/wix-data/v2/items/${item.id}` : '/wix-data/v2/items';
    const method = isUpdate ? 'PUT' : 'POST';
    const res = await this.fetchMemberApi(endpoint, {
      method,
      body: JSON.stringify({
        dataCollectionId: 'FAQs',
        dataItem: {
          ...(isUpdate ? { id: item.id } : {}),
          data: cleanData
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Failed to save FAQ.');
    return data?.dataItem;
  }

  async deleteFAQ(id) {
    const res = await this.fetchMemberApi(`/wix-data/v2/items/${id}?dataCollectionId=FAQs`, {
      method: 'DELETE'
    });
    if (!res.ok && res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || 'Failed to delete FAQ.');
    }
    return true;
  }

  async saveFooterItem(item) {
    const rawId = item.id ? String(item.id) : '';
    const isUpdate = Boolean(
      rawId &&
      !rawId.startsWith('ql-') &&
      !rawId.startsWith('cert-') &&
      !rawId.startsWith('default-')
    );
    const cleanData = {
      section: (item.section || '').trim(),
      title: (item.title || '').trim(),
      description: (item.description || '').trim(),
      linkUrl: (item.linkUrl || '').trim(),
      imageUrl: (item.imageUrl || '').trim(),
      order: Number(item.order) || 1
    };
    const endpoint = isUpdate ? `/wix-data/v2/items/${rawId}` : '/wix-data/v2/items';
    const method = isUpdate ? 'PUT' : 'POST';
    const res = await this.fetchMemberApi(endpoint, {
      method,
      body: JSON.stringify({
        dataCollectionId: 'Footer',
        dataItem: {
          ...(isUpdate ? { id: rawId } : {}),
          data: cleanData
        }
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Failed to save footer item.');
    return data?.dataItem;
  }

  async deleteFooterItem(id) {
    const res = await this.fetchMemberApi(`/wix-data/v2/items/${id}?dataCollectionId=Footer`, {
      method: 'DELETE'
    });
    if (!res.ok && res.status !== 404) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || 'Failed to delete footer item.');
    }
    return true;
  }

  interpolateLocationEmail(template, vars = {}) {
    if (!template) return '';
    return String(template)
      .replace(/\{\{\s*studentName\s*\}\}/gi, vars.studentName || 'Student')
      .replace(/\{\{\s*courseTitle\s*\}\}/gi, vars.courseTitle || '')
      .replace(/\{\{\s*sessionDate\s*\}\}/gi, vars.sessionDate || '')
      .replace(/\{\{\s*sessionTime\s*\}\}/gi, vars.sessionTime || '')
      .replace(/\{\{\s*venue\s*\}\}/gi, vars.venue || '')
      .replace(/\{\{\s*city\s*\}\}/gi, vars.city || '')
      .replace(/\{\{\s*address\s*\}\}/gi, vars.address || '');
  }
}

const wixClient = new WixClient();
if (typeof window !== 'undefined') {
  window.wixClient = wixClient;
}
export { wixClient };
export default wixClient;
