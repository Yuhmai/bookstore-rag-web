// Khi chạy trên máy cá nhân giữ nguyên địa chỉ localhost dưới đây.
// Sau này deploy Backend lên Render xong, chỉ cần thay bằng URL Render (VD: https://ten-app.onrender.com/api/chat)
const API_URL = "https://bookstore-rag-web.onrender.com/api/chat";

const chatToggleBtn = document.getElementById("chat-toggle-btn");
const chatCloseBtn = document.getElementById("chat-close-btn");
const chatWidget = document.getElementById("chat-widget");
const chatMessages = document.getElementById("chat-messages");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const searchInput = document.getElementById("book-search");
const authorSearchInput = document.getElementById("author-search");
const editionFilter = document.getElementById("edition-filter");
const stockFilter = document.getElementById("stock-filter");
const sortSelect = document.getElementById("sort-books");
const homePage = document.getElementById("home-page");
const categoryPage = document.getElementById("category-page");
const newsPage = document.getElementById("news-page");
const homeBookGrid = document.getElementById("home-book-grid");
const homeSearchForm = document.getElementById("home-search-form");
const homeSearchInput = document.getElementById("home-search-input");
const viewedBooksSection = document.getElementById("viewed-books-section");
const viewedBooksGrid = document.getElementById("viewed-books-grid");
const bookGrid = document.querySelector("#category-page .book-grid");
const featuredCarousel = document.getElementById("featured-carousel");
const featuredTrack = document.getElementById("featured-track");
const featuredPagination = document.getElementById("featured-pagination");
const featuredPreviousButton = document.getElementById("featured-previous");
const featuredNextButton = document.getElementById("featured-next");
const featuredCarouselStatus = document.getElementById("featured-carousel-status");
let bookCards = Array.from(bookGrid.querySelectorAll(".book-card"));
const resultsCount = document.getElementById("results-count");
const noResults = document.getElementById("no-results");
const catalogStatus = document.getElementById("catalog-status");
const categoryLinks = Array.from(document.querySelectorAll(".category-sidebar a[data-category]"));
const navHomeLink = document.getElementById("nav-home-link");
const navCatalogLink = document.getElementById("nav-catalog-link");
const navNewsLink = document.getElementById("nav-news-link");
const categoryListToggle = document.getElementById("category-list-toggle");
const categorySidebarList = document.getElementById("category-sidebar-list");
let selectedCategory = "all";

const cartToggleBtn = document.getElementById("cart-toggle-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const cartPanel = document.getElementById("cart-panel");
const cartBackdrop = document.getElementById("cart-backdrop");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const placeOrderBtn = document.getElementById("place-order-btn");
const cartStatus = document.getElementById("cart-status");
const accountToggleBtn = document.getElementById("account-toggle-btn");
const accountBackdrop = document.getElementById("account-backdrop");
const accountCloseBtn = document.getElementById("account-close-btn");
const accountMessage = document.getElementById("account-message");
const authForms = document.getElementById("auth-forms");
const signInForm = document.getElementById("sign-in-form");
const signUpForm = document.getElementById("sign-up-form");
const showSignUpBtn = document.getElementById("show-sign-up-btn");
const showSignInBtn = document.getElementById("show-sign-in-btn");
const accountDetails = document.getElementById("account-details");
const customerAccountSections = document.getElementById("customer-account-sections");
const profileForm = document.getElementById("profile-form");
const orderHistoryList = document.getElementById("order-history-list");
const signOutBtn = document.getElementById("sign-out-btn");
const adminToggleBtn = document.getElementById("admin-toggle-btn");
const adminBannerToggleBtn = document.getElementById("admin-banner-toggle-btn");
const adminBackdrop = document.getElementById("admin-backdrop");
const adminCloseBtn = document.getElementById("admin-close-btn");
const adminBannerBackdrop = document.getElementById("admin-banner-backdrop");
const adminBannerCloseBtn = document.getElementById("admin-banner-close-btn");
const adminStatus = document.getElementById("admin-status");
const adminToast = document.getElementById("admin-toast");
const adminBannerStatus = document.getElementById("admin-banner-status");
const adminBannerList = document.getElementById("admin-banner-list");
const adminBannerForm = document.getElementById("admin-banner-form");
const adminAddBannerButton = document.getElementById("admin-add-banner-btn");
const adminBannerCancelButton = document.getElementById("admin-banner-cancel-btn");
const adminBannerImageInput = document.getElementById("admin-banner-image-input");
const adminBannerImageStatus = document.getElementById("admin-banner-image-status");
const adminBannerImagePreview = document.getElementById("admin-banner-image-preview");
const adminBannerArtworkType = adminBannerForm.elements.namedItem("artwork_type");
const adminBannerArtworkImageLabel = document.getElementById("admin-banner-artwork-image-label");
const adminBannerArtworkImageInput = document.getElementById("admin-banner-artwork-image-input");
const adminBannerArtworkImageStatus = document.getElementById("admin-banner-artwork-image-status");
const adminBannerArtworkImagePreview = document.getElementById("admin-banner-artwork-image-preview");
const adminBannerDestinationType = adminBannerForm.elements.namedItem("destination_type");
const adminBannerDestinationId = adminBannerForm.elements.namedItem("destination_id");
const adminBannerDestinationIdLabel = document.getElementById("admin-banner-destination-id-label");
const adminBannerDestinationUrlLabel = document.getElementById("admin-banner-destination-url-label");
const adminBannerDestinationUrl = adminBannerForm.elements.namedItem("destination_url");
const bookAdminForm = document.getElementById("book-admin-form");
const bookAdminFormTitle = document.getElementById("book-admin-form-title");
const adminBookList = document.getElementById("admin-book-list");
const bookImageInput = document.getElementById("book-image-input");
const bookImageStatus = document.getElementById("book-image-status");
const bookImagePreview = document.getElementById("book-image-preview");
const cancelBookEditBtn = document.getElementById("cancel-book-edit-btn");
const downloadBookTemplateBtn = document.getElementById("download-book-template-btn");
const bookImportInput = document.getElementById("book-import-file");
const bookImportMessage = document.getElementById("book-import-message");
const bookImportPreview = document.getElementById("book-import-preview");
const bookImportSummary = document.getElementById("book-import-summary");
const bookImportErrors = document.getElementById("book-import-errors");
const bookImportPreviewBody = document.getElementById("book-import-preview-body");
const bookImportSubmitBtn = document.getElementById("book-import-submit-btn");
const adminBookSearch = document.getElementById("admin-book-search");
const adminBookCategoryFilter = document.getElementById("admin-book-category-filter");
const adminBookVisibilityFilter = document.getElementById("admin-book-visibility-filter");
const adminBookStockFilter = document.getElementById("admin-book-stock-filter");
const adminBookCount = document.getElementById("admin-book-count");
let pendingBookImports = [];
let adminToastDismissTimer = null;
let adminToastHideTimer = null;
let adminBookFormMode = "new-story";
let adminBookFormSeriesId = "";
let selectedBannerImage = null;
let currentBannerImageUrl = "";
let bannerImagePreviewObjectUrl = "";
let bannerImageValidationError = "";
let selectedBannerArtworkImage = null;
let currentBannerArtworkImageUrl = "";
let bannerArtworkImagePreviewObjectUrl = "";
let bannerArtworkImageValidationError = "";
let adminBanners = [];
let homepageBanners = null;
let isInitialBannerLoadPending = true;
let selectedBookImage = null;
let currentBookImageUrl = "";
let bookImagePreviewObjectUrl = "";
let bookImageValidationError = "";
const bookImageExtensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"]
]);
const maxBookImageSize = 5 * 1024 * 1024;
const SHEETJS_CDN_URL = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
let sheetJsLoadPromise = null;

function debounce(fn, delay = 120) {
  let timerId = null;
  return (...args) => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => fn(...args), delay);
  };
}

function ensureSheetJsLoaded() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (sheetJsLoadPromise) return sheetJsLoadPromise;
  sheetJsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SHEETJS_CDN_URL;
    script.async = true;
    script.onload = () => {
      if (window.XLSX) resolve(window.XLSX);
      else {
        sheetJsLoadPromise = null;
        reject(new Error("Không tải được thư viện Excel."));
      }
    };
    script.onerror = () => {
      sheetJsLoadPromise = null;
      reject(new Error("Không thể tải thư viện Excel. Hãy kiểm tra mạng và thử lại."));
    };
    document.head.appendChild(script);
  });
  return sheetJsLoadPromise;
}

function buildBookSearchIndex(book) {
  const titleRawWords = normalizeText(book.title, false).split(/\s+/).filter(Boolean);
  const titleFoldedWords = normalizeText(book.title).split(/\s+/).filter(Boolean);
  const authorFoldedWords = normalizeText(book.author || "").split(/\s+/).filter(Boolean);
  return {
    titleRawWords,
    titleFoldedWords,
    titleRawCompact: titleRawWords.join(""),
    titleFoldedCompact: titleFoldedWords.join(""),
    authorFoldedWords
  };
}

let books = bookCards.map((card, index) => {
  const book = {
    id: card.dataset.id,
    seriesId: card.dataset.seriesId || "",
    title: card.querySelector("h3").textContent.trim(),
    author: card.querySelector(".author").textContent.trim().replace(/^Tác giả:\s*/, ""),
    publisher: card.querySelector(".badge")?.textContent.trim() || "",
    category: card.dataset.category,
    edition: card.dataset.edition.split(/\s+/),
    editionValue: card.dataset.edition,
    editionDetails: card.dataset.editionDetails || "",
    imageUrl: card.dataset.imageUrl || "",
    description: "",
    createdAt: card.dataset.createdAt || "",
    price: Number(card.dataset.price),
    inStock: card.dataset.stock === "true",
    isActive: true,
    index
  };
  book._search = buildBookSearchIndex(book);
  return book;
});
let booksById = new Map(books.map((book) => [book.id, book]));
let groupCardsByKey = new Map();
const money = new Intl.NumberFormat("vi-VN");
let cart = loadCart();
let currentUser = null;
let currentUserIsAdmin = null;
let cartSyncQueue = Promise.resolve();
const supabaseConfig = window.SUPABASE_CONFIG;
const supabaseClient = window.supabase && supabaseConfig
  ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.publishableKey)
  : null;
let catalogRows = [];
let catalogGroups = [];
let catalogLoaded = false;
let featuredSlides = [];
let adminCatalogRows = [];
let adminSeriesRows = [];
const expandedAdminSeries = new Set();
const adminBookCategoryLabels = new Map([
  ["manga", "Manga"],
  ["lightnovel", "Light Novel"],
  ["detective", "Trinh thám"],
  ["boxset", "Boxset"]
]);
const viewedBooksStorageKey = "bookstore-viewed-books";
const maxViewedBooks = 8;
let viewedBookIds = loadViewedBookIds();
let currentFeaturedSlide = 0;
let featuredCarouselTimer = null;
let lastBookCardTrigger = null;
let legacyBookIds = new Map();
const bookDetailsBackdrop = document.getElementById("book-details-backdrop");
const bookDetailsCloseBtn = document.getElementById("book-details-close-btn");
const bookDetailsTitle = document.getElementById("book-details-title");
const bookDetailsCover = document.getElementById("book-details-cover");
const bookDetailsAuthor = document.getElementById("book-details-author");
const bookDetailsPublisher = document.getElementById("book-details-publisher");
const bookVariantSelect = document.getElementById("book-variant-select");
const bookDetailsDescription = document.getElementById("book-details-description");
const bookDetailsPrice = document.getElementById("book-details-price");
const bookDetailsStock = document.getElementById("book-details-stock");
const bookDetailsMessage = document.getElementById("book-details-message");
const bookDetailsAddBtn = document.getElementById("book-details-add-btn");

function getSeriesTitle(title) {
  return title
    .replace(/\s*(?:[-–—:]\s*)?(?:\(\s*)?(?:trọn\s+bộ\s+)?boxset(?:\s+\d+\s+tập)?\s*\)?$/i, "")
    .replace(/\s*(?:[-–—]\s*)?tập\s+\d+\b.*$/i, "")
    .replace(/\s*[-–—:]\s*$/, "")
    .trim();
}

function getPublisherDisplayName(publisher) {
  return publisher.replace(/\s*\/\s*NXB Phụ Nữ Việt Nam\s*$/i, "").trim();
}

function getVolumeNumber(title) {
  const match = title.match(/(?:[-–—]\s*)?tập\s+(\d+)\b/i);
  return match ? Number(match[1]) : null;
}

function getVolumeLabel(book) {
  const volume = getVolumeNumber(book.title);
  if (volume !== null) return `Tập ${volume}`;
  const boxset = book.title.match(/\bboxset(?:\s+(\d+)\s+tập)?/i);
  if (boxset) return boxset[1] ? `Boxset ${boxset[1]} tập` : "Boxset";
  if (book.edition.includes("boxset")) return "Boxset";
  return book.title;
}

function getVolumeOptionLabel(book) {
  const seriesTitle = getSeriesTitle(book.title);
  const titleSuffix = book.title.slice(seriesTitle.length).replace(/^\s*[-–—:]\s*/, "").trim();
  return titleSuffix || getVolumeLabel(book);
}

function getEditionLabel(book) {
  if (book.editionDetails) return book.editionDetails;
  const labels = [];
  if (book.edition.includes("limited")) labels.push("Bản giới hạn");
  else if (book.edition.includes("special")) labels.push("Bản đặc biệt");
  else if (book.edition.includes("boxset")) labels.push("Boxset");
  else labels.push("Bản thường");
  if (book.edition.includes("boxset") && !labels.includes("Boxset")) labels.push("Boxset");
  return labels.join(" · ");
}

function getSortedGroupVolumes(group) {
  return [...group.books].sort((a, b) => {
    const volumeA = getVolumeNumber(a.title);
    const volumeB = getVolumeNumber(b.title);
    if (volumeA !== null && volumeB !== null && volumeA !== volumeB) return volumeA - volumeB;
    if (volumeA !== null && volumeB === null) return -1;
    if (volumeA === null && volumeB !== null) return 1;
    return getEditionLabel(a).localeCompare(getEditionLabel(b), "vi");
  });
}

function getDefaultGroupVolume(group) {
  const volumes = getSortedGroupVolumes(group);
  return volumes.find((book) => book.inStock) || volumes[0] || null;
}

function compareByTimestampDesc(a, b) {
  const timeA = Date.parse(a.createdAt);
  const timeB = Date.parse(b.createdAt);
  const hasTimeA = Number.isFinite(timeA);
  const hasTimeB = Number.isFinite(timeB);
  if (hasTimeA && hasTimeB && timeA !== timeB) return timeB - timeA;
  if (hasTimeA !== hasTimeB) return hasTimeA ? -1 : 1;
  return b.index - a.index;
}

function getLatestGroupVolume(group) {
  return [...group.books].sort((a, b) => {
    const volumeA = getVolumeNumber(a.title);
    const volumeB = getVolumeNumber(b.title);
    if (volumeA !== null && volumeB !== null && volumeA !== volumeB) return volumeB - volumeA;
    if (volumeA !== null && volumeB === null) return -1;
    if (volumeA === null && volumeB !== null) return 1;
    return compareByTimestampDesc(a, b);
  })[0] || null;
}

function groupBooksBySeries(bookList) {
  const groups = new Map();
  bookList.forEach((book) => {
    const title = getSeriesTitle(book.title) || book.title;
    const key = normalizeText(title);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        id: book.seriesId || key,
        title,
        author: book.author,
        publisher: book.publisher,
        category: book.category,
        index: book.index,
        minPrice: Number.POSITIVE_INFINITY,
        maxPrice: Number.NEGATIVE_INFINITY,
        books: []
      });
    }
    const group = groups.get(key);
    group.books.push(book);
    if (Number.isFinite(book.price)) {
      group.minPrice = Math.min(group.minPrice, book.price);
      group.maxPrice = Math.max(group.maxPrice, book.price);
    }
    if (!group.publisher && book.publisher) group.publisher = book.publisher;
    if (!group.author && book.author) group.author = book.author;
  });
  return Array.from(groups.values());
}

function buildBookCard(group, volume = null) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.dataset.groupId = group.key;
  if (volume) card.dataset.bookId = volume.id;

  const publisher = document.createElement("span");
  publisher.className = "badge";
  publisher.textContent = getPublisherDisplayName(group.publisher) || "Nhà xuất bản chưa cập nhật";

  const cover = volume && volume.imageUrl ? document.createElement("img") : null;
  if (cover) {
    cover.className = "book-card-cover";
    cover.src = volume.imageUrl;
    cover.alt = `Ảnh bìa ${volume.title}`;
    cover.loading = "lazy";
    cover.decoding = "async";
  }
  if (volume && !cover) card.classList.add("book-card--no-cover");

  const title = document.createElement("h3");
  title.textContent = volume ? volume.title : group.title;
  title.title = title.textContent;
  const priceBook = volume || getDefaultGroupVolume(group);
  const price = document.createElement("p");
  price.className = "book-card-price";
  price.textContent = priceBook
    ? `${volume ? "" : "Từ "}${formatPrice(priceBook.price)}`
    : "Giá đang cập nhật";
  const author = document.createElement("p");
  author.className = "author";
  author.textContent = `Tác giả: ${(volume && volume.author) || group.author || "Đang cập nhật"}`;
  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "book-open-btn";
  openButton.textContent = "Xem chi tiết";
  openButton.setAttribute("aria-label", `Xem chi tiết ${title.textContent}`);
  if (volume) publisher.textContent = getPublisherDisplayName(volume.publisher) || "Nhà xuất bản chưa cập nhật";
  if (cover) card.appendChild(cover);
  card.append(title, price);
  card.append(author, publisher, openButton);
  return card;
}

function loadViewedBookIds() {
  try {
    const savedKeys = JSON.parse(localStorage.getItem(viewedBooksStorageKey) || "[]");
    if (!Array.isArray(savedKeys) || !savedKeys.every((key) => typeof key === "string")) {
      throw new TypeError("Dữ liệu lịch sử tập truyện đã xem không hợp lệ");
    }
    return [...new Set(savedKeys)].slice(0, maxViewedBooks);
  } catch (error) {
    console.error("Không thể đọc lịch sử tập truyện đã xem:", error);
    return [];
  }
}

function renderViewedBooks() {
  const groupsByKey = new Map(catalogGroups.map((group) => [group.key, group]));
  const viewedVolumes = viewedBookIds.map((id) => {
    const book = booksById.get(id) || legacyBookIds.get(id);
    if (book) return book;
    const legacyGroup = groupsByKey.get(id);
    return legacyGroup ? getDefaultGroupVolume(legacyGroup) : null;
  }).filter(Boolean);
  const resolvedIds = [...new Set(viewedVolumes.map((book) => book.id))].slice(0, maxViewedBooks);
  if (catalogLoaded && (resolvedIds.some((id, index) => id !== viewedBookIds[index])
    || resolvedIds.length !== viewedBookIds.length)) {
    viewedBookIds = resolvedIds;
    saveViewedBookIds();
  }

  const groupsByBookId = new Map(catalogGroups.flatMap((group) =>
    group.books.map((book) => [book.id, group])
  ));
  viewedBooksSection.hidden = viewedVolumes.length === 0;
  viewedBooksGrid.replaceChildren(...viewedVolumes
    .slice(0, maxViewedBooks)
    .map((book) => {
      const group = groupsByBookId.get(book.id);
      return group ? buildBookCard(group, book) : null;
    })
    .filter(Boolean));
}

function saveViewedBookIds() {
  try {
    localStorage.setItem(viewedBooksStorageKey, JSON.stringify(viewedBookIds));
  } catch (error) {
    console.error("Không thể lưu lịch sử tập truyện đã xem:", error);
  }
}

function recordViewedBook(book) {
  const nextViewedBookIds = [
    book.id,
    ...viewedBookIds.filter((id) => id !== book.id)
  ].slice(0, maxViewedBooks);
  if (nextViewedBookIds.every((id, index) => id === viewedBookIds[index])
    && nextViewedBookIds.length === viewedBookIds.length) return;
  viewedBookIds = nextViewedBookIds;
  saveViewedBookIds();
  renderViewedBooks();
}

function showFeaturedSlide(index) {
  if (featuredSlides.length === 0) return;

  currentFeaturedSlide = (index + featuredSlides.length) % featuredSlides.length;
  featuredTrack.style.transform = `translateX(-${currentFeaturedSlide * 100}%)`;
  Array.from(featuredTrack.children).forEach((slide, slideIndex) => {
    const isActive = slideIndex === currentFeaturedSlide;
    slide.setAttribute("aria-hidden", String(!isActive));
    slide.querySelector(".featured-cta").tabIndex = isActive ? 0 : -1;
  });
  Array.from(featuredPagination.children).forEach((dot, dotIndex) => {
    if (dotIndex === currentFeaturedSlide) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

function stopFeaturedCarousel() {
  if (featuredCarouselTimer !== null) {
    window.clearInterval(featuredCarouselTimer);
    featuredCarouselTimer = null;
  }
}

function startFeaturedCarousel() {
  stopFeaturedCarousel();
  if (
    featuredSlides.length < 2
    || homePage.hidden
    || document.hidden
    || !bookDetailsBackdrop.hidden
    || (featuredCarousel.contains(document.activeElement)
      && document.activeElement.classList.contains("featured-cta"))
  ) return;

  featuredCarouselTimer = window.setInterval(() => {
    showFeaturedSlide(currentFeaturedSlide + 1);
  }, 5000);
}

function getFeaturedBannerDestination(banner) {
  if (banner.fallbackGroup) return { group: banner.fallbackGroup, book: null };
  if (banner.destination_type === "series") {
    return {
      group: catalogGroups.find((group) => group.id === banner.destination_id) || null,
      book: null
    };
  }
  if (banner.destination_type === "book") {
    const book = booksById.get(banner.destination_id) || null;
    return {
      group: book
        ? catalogGroups.find((group) => group.books.some((volume) => volume.id === book.id)) || null
        : null,
      book
    };
  }
  return { group: null, book: null };
}

function openFeaturedBannerDestination(banner, destination, trigger) {
  if (banner.destination_type === "url") {
    let url;
    try {
      url = new URL(banner.destination_url);
    } catch (error) {
      console.error("Đường dẫn banner không hợp lệ:", error);
      featuredCarouselStatus.textContent = "Đường dẫn của banner không hợp lệ.";
      featuredCarouselStatus.hidden = false;
      return;
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      featuredCarouselStatus.textContent = "Banner chỉ hỗ trợ đường dẫn HTTP hoặc HTTPS.";
      featuredCarouselStatus.hidden = false;
      return;
    }
    window.open(url.href, "_blank", "noopener,noreferrer");
    return;
  }
  if (destination.group) {
    openBookDetails(destination.group, trigger, destination.book?.id || "");
    return;
  }
  featuredCarouselStatus.textContent = "Không tìm thấy truyện hoặc tập được liên kết với banner này.";
  featuredCarouselStatus.hidden = false;
}

function showFeaturedArtworkPlaceholder(artwork, titleText) {
  artwork.classList.remove("featured-artwork--image");
  artwork.classList.remove("featured-artwork--portrait-crop");
  const artworkLabel = document.createElement("span");
  artworkLabel.textContent = "YUHMAI BOOKSTORE";
  const artworkTitle = document.createElement("strong");
  artworkTitle.textContent = titleText;
  artwork.replaceChildren(artworkLabel, artworkTitle);
}

function renderFeaturedCarousel() {
  featuredTrack.replaceChildren();
  featuredPagination.replaceChildren();
  if (homepageBanners === null && isInitialBannerLoadPending) {
    featuredCarousel.hidden = true;
    stopFeaturedCarousel();
    return;
  }
  featuredSlides = homepageBanners === null
    ? catalogGroups.map((group) => ({
      id: group.id,
      title: group.title,
      description: "",
      image_url: "",
      button_text: "Xem chi tiết",
      destination_type: "series",
      destination_id: group.id,
      destination_url: "",
      fallbackGroup: group
    }))
    : homepageBanners.filter((banner) => banner.is_active);
  featuredCarousel.hidden = featuredSlides.length === 0;
  if (featuredSlides.length === 0) {
    stopFeaturedCarousel();
    return;
  }

  featuredSlides.forEach((banner, index) => {
    const destination = getFeaturedBannerDestination(banner);
    const latestVolume = destination.group ? getLatestGroupVolume(destination.group) : null;
    const artworkType = banner.artwork_type || "latest_volume";
    const slide = document.createElement("article");
    slide.className = `featured-slide featured-slide--${(index % 4) + 1}`;
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${index + 1} trên ${featuredSlides.length}: ${banner.title}`);
    if (banner.text_effects_enabled !== false) {
      slide.classList.add("featured-slide--text-effects");
    }

    if (banner.image_url) {
      slide.classList.add("featured-slide--has-background");
      const backgroundImage = document.createElement("img");
      backgroundImage.className = "featured-background";
      backgroundImage.src = banner.image_url;
      backgroundImage.alt = "";
      backgroundImage.setAttribute("aria-hidden", "true");
      backgroundImage.loading = "lazy";
      backgroundImage.decoding = "async";
      slide.appendChild(backgroundImage);
    }

    const copy = document.createElement("div");
    copy.className = "featured-copy";
    const title = document.createElement("h3");
    title.textContent = banner.title;
    const description = document.createElement("p");
    description.className = "featured-description";
    description.textContent = banner.description || "";
    description.hidden = !banner.description;
    const author = document.createElement("p");
    author.className = "featured-author";
    author.textContent = `Tác giả: ${destination.group?.author || "Đang cập nhật"}`;
    author.hidden = !destination.group;
    const publisher = document.createElement("p");
    publisher.className = "featured-publisher";
    publisher.textContent = getPublisherDisplayName(destination.group?.publisher || "") || "Nhà xuất bản chưa cập nhật";
    publisher.hidden = !destination.group;
    const viewButton = document.createElement("button");
    viewButton.className = "featured-cta";
    viewButton.type = "button";
    viewButton.textContent = banner.button_text || "Xem chi tiết";
    viewButton.disabled = banner.destination_type !== "url" && !destination.group;
    viewButton.setAttribute("aria-label", `${viewButton.textContent} ${banner.title}`);
    viewButton.addEventListener("click", () => openFeaturedBannerDestination(banner, destination, viewButton));
    copy.append(title, description, author, publisher, viewButton);

    if (artworkType === "hidden") {
      slide.classList.add("featured-slide--no-artwork");
    } else {
      const artwork = document.createElement("div");
      artwork.className = "featured-artwork";
      artwork.setAttribute("aria-hidden", "true");
      const artworkImageUrl = artworkType === "image"
        ? banner.artwork_image_url
        : latestVolume?.imageUrl;
      if (artworkImageUrl) {
        artwork.classList.add("featured-artwork--image");
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        const cropSquareSlimeCover = artworkType === "latest_volume"
          && destination.group?.title === "Về Chuyện Tôi Chuyển Sinh Thành Slime";
        image.addEventListener("load", () => {
          const aspectRatio = image.naturalWidth / image.naturalHeight;
          if (cropSquareSlimeCover && aspectRatio >= 0.9 && aspectRatio <= 1.1) {
            artwork.classList.add("featured-artwork--portrait-crop");
          }
        }, { once: true });
        image.addEventListener("error", () => {
          showFeaturedArtworkPlaceholder(
            artwork,
            artworkType === "image" ? "Ảnh chưa được tải" : latestVolume?.title || banner.title
          );
        }, { once: true });
        image.src = artworkImageUrl;
        artwork.appendChild(image);
      } else {
        const placeholderTitle = artworkType === "image"
          ? "Ảnh chưa được tải"
          : latestVolume?.title || banner.title;
        showFeaturedArtworkPlaceholder(artwork, placeholderTitle);
      }
      slide.appendChild(artwork);
    }
    slide.prepend(copy);
    featuredTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "featured-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Hiển thị banner ${index + 1}: ${banner.title}`);
    dot.addEventListener("click", () => {
      showFeaturedSlide(index);
      startFeaturedCarousel();
    });
    featuredPagination.appendChild(dot);
  });

  featuredPreviousButton.hidden = featuredSlides.length < 2;
  featuredNextButton.hidden = featuredSlides.length < 2;
  currentFeaturedSlide = Math.min(currentFeaturedSlide, featuredSlides.length - 1);
  showFeaturedSlide(currentFeaturedSlide);
  startFeaturedCarousel();
}

function renderBookCards() {
  catalogGroups = groupBooksBySeries(books);
  renderFeaturedCarousel();
  groupCardsByKey = new Map();
  bookCards = catalogGroups.map((group) => {
    const card = buildBookCard(group);
    groupCardsByKey.set(group.key, card);
    return card;
  });
  bookGrid.replaceChildren(...bookCards);
  const groupsByBookId = new Map(catalogGroups.flatMap((group) =>
    group.books.map((book) => [book.id, group])
  ));
  const newestBooks = [...books].sort(compareByTimestampDesc);
  homeBookGrid.replaceChildren(...newestBooks.map((book) =>
    buildBookCard(groupsByBookId.get(book.id), book)
  ));
  renderViewedBooks();
  filterAndSortBooks();
}

function renderCatalogRows(rows) {
  catalogRows = rows;
  catalogLoaded = true;
  books = rows.map((row, index) => {
    const book = {
      id: row.id,
      legacyId: row.legacy_id || "",
      seriesId: row.series_id || "",
      title: row.title,
      author: row.author || "",
      publisher: getPublisherDisplayName(row.publisher || ""),
      category: row.category || "manga",
      edition: (row.edition || "regular").split(/\s+/),
      editionValue: row.edition || "regular",
      editionDetails: row.edition_details || "",
      imageUrl: row.image_url || "",
      description: row.description || "",
      createdAt: row.created_at || "",
      price: Number(row.price),
      inStock: row.in_stock === true,
      isActive: row.is_active !== false,
      index
    };
    book._search = buildBookSearchIndex(book);
    return book;
  });
  booksById = new Map(books.map((book) => [book.id, book]));
  legacyBookIds = new Map(books.filter((book) => book.legacyId).map((book) => [book.legacyId, book]));
  renderBookCards();

  const migratedCart = new Map();
  Array.from(cart).forEach(([id, quantity]) => {
    const currentId = booksById.has(id) ? id : (legacyBookIds.get(id)?.id || id);
    migratedCart.set(currentId, Math.min(99, (migratedCart.get(currentId) || 0) + quantity));
  });
  cart = migratedCart;
  cart = new Map(Array.from(cart).filter(([id]) => {
    const book = booksById.get(id);
    return book && book.inStock && book.isActive;
  }));
  renderCart();
  if (!currentUser) saveCart();
}

async function fetchHomepageBannersData() {
  const { data, error } = await supabaseClient
    .from("homepage_banners")
    .select("id, title, description, image_url, artwork_type, artwork_image_url, text_effects_enabled, button_text, destination_type, destination_id, destination_url, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  return data || [];
}

async function loadCatalogFromSupabase() {
  const [catalogResult, bannerResult] = await Promise.allSettled([
    supabaseClient
      .from("book_catalog")
      .select("id, legacy_id, series_id, title, author, publisher, category, price, edition, edition_details, image_url, description, in_stock, is_active, created_at")
      .eq("is_active", true)
      .order("title"),
    fetchHomepageBannersData()
  ]);

  isInitialBannerLoadPending = false;

  if (bannerResult.status === "fulfilled") {
    homepageBanners = bannerResult.value;
    featuredCarouselStatus.hidden = true;
    featuredCarouselStatus.textContent = "";
  } else {
    console.error("Không thể tải banner trang chủ:", bannerResult.reason);
    featuredCarouselStatus.textContent = "Không tải được banner đã lưu. Hãy kiểm tra schema Supabase.";
    featuredCarouselStatus.hidden = false;
  }

  if (catalogResult.status === "rejected") {
    renderFeaturedCarousel();
    throw catalogResult.reason;
  }
  const { data, error } = catalogResult.value;
  if (error) {
    renderFeaturedCarousel();
    throw error;
  }

  renderCatalogRows(data);
  catalogStatus.textContent = "";
  openLinkedBookFromHash();
}

async function loadHomepageBanners() {
  homepageBanners = await fetchHomepageBannersData();
  isInitialBannerLoadPending = false;
  featuredCarouselStatus.hidden = true;
  featuredCarouselStatus.textContent = "";
  renderFeaturedCarousel();
}

chatToggleBtn.addEventListener("click", () => {
  chatWidget.classList.toggle("hidden");
});

chatCloseBtn.addEventListener("click", () => {
  chatWidget.classList.add("hidden");
});

function normalizeText(text, ignoreAccents = true) {
  let normalized = text.normalize("NFC").toLocaleLowerCase("vi");
  if (ignoreAccents) {
    normalized = normalized.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }
  return normalized.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const searchStopWords = new Set(["va", "la", "co", "cua", "cho", "tim", "sach", "truyen", "cuon", "quyen", "loai", "nao", "nhe"]);

function isCloseMatch(queryToken, textToken) {
  if (queryToken.length < 4) return queryToken === textToken;
  if (textToken.includes(queryToken)) return true;
  if (Math.abs(queryToken.length - textToken.length) > 1) return false;

  let mismatches = 0;
  let queryIndex = 0;
  let textIndex = 0;
  while (queryIndex < queryToken.length && textIndex < textToken.length) {
    if (queryToken[queryIndex] === textToken[textIndex]) {
      queryIndex += 1;
      textIndex += 1;
      continue;
    }

    mismatches += 1;
    if (mismatches > 1) return false;
    if (queryToken.length > textToken.length) queryIndex += 1;
    else if (queryToken.length < textToken.length) textIndex += 1;
    else {
      queryIndex += 1;
      textIndex += 1;
    }
  }

  return mismatches + (queryToken.length - queryIndex) + (textToken.length - textIndex) <= 1;
}

function filterAndSortBooks() {
  const queryTokens = normalizeText(searchInput.value, false)
    .split(/\s+/)
    .map((raw) => ({ raw, folded: normalizeText(raw) }))
    .filter((token) => token.folded && !searchStopWords.has(token.folded));
  const authorTokens = normalizeText(authorSearchInput.value).split(/\s+/).filter(Boolean);
  const category = selectedCategory;
  const selectedEdition = editionFilter.value;
  const selectedStock = stockFilter.value;

  const baseFilteredBooks = books.filter((book) => {
    const matchesCategory = category === "all"
      || (category === "manga-lightnovel" && ["manga", "lightnovel"].includes(book.category))
      || book.category === category;
    if (!matchesCategory) return false;

    const matchesEdition = selectedEdition === "all" || book.edition.includes(selectedEdition);
    if (!matchesEdition) return false;

    const matchesStock = selectedStock === "all"
      || (selectedStock === "in-stock" && book.inStock)
      || (selectedStock === "out-of-stock" && !book.inStock);
    if (!matchesStock) return false;

    if (authorTokens.length === 0) return true;
    const authorWords = book._search.authorFoldedWords;
    return authorTokens.every((token) => authorWords.some((word) => word.includes(token)));
  });

  function findMatches(ignoreAccents, allowShortPrefix = false) {
    if (queryTokens.length === 0) return baseFilteredBooks;
    const tokens = queryTokens.map((token) => (ignoreAccents ? token.folded : token.raw));
    const exactTokens = new Set(tokens.filter((token) =>
      baseFilteredBooks.some((book) => {
        const words = ignoreAccents ? book._search.titleFoldedWords : book._search.titleRawWords;
        const compact = ignoreAccents ? book._search.titleFoldedCompact : book._search.titleRawCompact;
        return words.some((word) => word === token || (token.length >= 4 && word.includes(token)))
          || (tokens.length === 1 && token.length >= 6 && compact.includes(token));
      })
    ));

    return baseFilteredBooks.filter((book) => {
      const words = ignoreAccents ? book._search.titleFoldedWords : book._search.titleRawWords;
      const compact = ignoreAccents ? book._search.titleFoldedCompact : book._search.titleRawCompact;
      return tokens.every((token) =>
        words.some((word) =>
          word === token
          || (token.length >= 4 && word.includes(token))
          || (allowShortPrefix && token.length >= 1 && word.startsWith(token))
          || (!exactTokens.has(token) && isCloseMatch(token, word))
        )
        || (tokens.length === 1 && token.length >= 6 && compact.includes(token))
      );
    });
  }

  let matchingBooks = findMatches(false);
  if (matchingBooks.length === 0 && queryTokens.length > 0) {
    matchingBooks = findMatches(true, true);
  }
  const matchingBookIds = new Set(matchingBooks.map((book) => book.id));
  const matchingGroups = catalogGroups.filter((group) =>
    group.books.some((book) => matchingBookIds.has(book.id))
  );

  const sortBy = sortSelect.value;
  matchingGroups.sort((a, b) => {
    if (sortBy === "price-asc") return a.minPrice - b.minPrice;
    if (sortBy === "price-desc") return b.maxPrice - a.maxPrice;
    if (sortBy === "title-asc") return a.title.localeCompare(b.title, "vi");
    return a.index - b.index;
  });

  const matchingGroupKeys = new Set(matchingGroups.map((group) => group.key));
  const fragment = document.createDocumentFragment();
  matchingGroups.forEach((group) => {
    const card = groupCardsByKey.get(group.key);
    if (!card) return;
    card.hidden = false;
    fragment.appendChild(card);
  });
  catalogGroups.forEach((group) => {
    if (matchingGroupKeys.has(group.key)) return;
    const card = groupCardsByKey.get(group.key);
    if (!card) return;
    card.hidden = true;
    fragment.appendChild(card);
  });
  bookGrid.replaceChildren(fragment);

  resultsCount.textContent = `Hiển thị ${matchingGroups.length}/${catalogGroups.length} truyện`;
  noResults.hidden = matchingGroups.length > 0;
  categoryLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.category === category);
  });
}

function updatePageView() {
  const isCategoryPage = window.location.hash === "#category-page";
  const isNewsPage = window.location.hash === "#news-page";
  const isHomePage = !isCategoryPage && !isNewsPage;
  homePage.hidden = !isHomePage;
  categoryPage.hidden = !isCategoryPage;
  newsPage.hidden = !isNewsPage;
  navHomeLink.classList.toggle("active", isHomePage);
  navCatalogLink.classList.toggle("active", isCategoryPage);
  navNewsLink.classList.toggle("active", isNewsPage);
  window.scrollTo(0, 0);
  if (isHomePage) startFeaturedCarousel();
  else stopFeaturedCarousel();
}

function updateBookDetails() {
  const selectedBook = booksById.get(bookVariantSelect.value);
  if (!selectedBook) {
    bookDetailsCover.hidden = true;
    bookDetailsCover.removeAttribute("src");
    bookDetailsAddBtn.disabled = true;
    return;
  }

  bookDetailsCover.hidden = !selectedBook.imageUrl;
  if (selectedBook.imageUrl) {
    bookDetailsCover.src = selectedBook.imageUrl;
    bookDetailsCover.alt = `Ảnh bìa ${selectedBook.title}`;
  } else bookDetailsCover.removeAttribute("src");
  bookDetailsPublisher.textContent = getPublisherDisplayName(selectedBook.publisher) || "Nhà xuất bản chưa cập nhật";
  bookDetailsDescription.textContent = selectedBook.description || "Chưa có mô tả cho tập này.";
  bookDetailsPrice.textContent = formatPrice(selectedBook.price);
  bookDetailsStock.textContent = selectedBook.inStock ? "Còn hàng" : "Hiện đã hết hàng";
  bookDetailsStock.classList.toggle("out", !selectedBook.inStock);
  bookDetailsAddBtn.disabled = !selectedBook.inStock;
  bookDetailsAddBtn.textContent = selectedBook.inStock ? "Thêm vào giỏ hàng" : "Hết hàng";
  bookDetailsMessage.textContent = "";
  bookDetailsMessage.classList.remove("error");
}

function openBookDetails(group, trigger = null, selectedBookId = "") {
  stopFeaturedCarousel();
  const card = groupCardsByKey.get(group.key);
  lastBookCardTrigger = trigger || card?.querySelector(".book-open-btn") || null;
  bookDetailsTitle.textContent = group.title;
  bookDetailsAuthor.textContent = `Tác giả: ${group.author || "Đang cập nhật"}`;
  bookVariantSelect.replaceChildren();

  const variants = getSortedGroupVolumes(group);
  variants.forEach((book) => {
    const option = document.createElement("option");
    const stockLabel = book.inStock ? "" : " — Hết hàng";
    option.value = book.id;
    option.textContent = `${getVolumeOptionLabel(book)} — ${getEditionLabel(book)}${stockLabel}`;
    bookVariantSelect.appendChild(option);
  });

  const firstInStock = variants.find((book) => book.inStock);
  bookVariantSelect.value = variants.find((book) => book.id === selectedBookId)?.id
    || (firstInStock || variants[0])?.id
    || "";
  updateBookDetails();
  const selectedBook = booksById.get(bookVariantSelect.value);
  if (selectedBook) recordViewedBook(selectedBook);
  bookDetailsBackdrop.hidden = false;
  bookDetailsCloseBtn.focus();
}

function closeBookDetails() {
  bookDetailsBackdrop.hidden = true;
  if (window.location.hash.startsWith("#book=")) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
  if (lastBookCardTrigger?.classList.contains("featured-cta")) {
    featuredCarousel.focus({ preventScroll: true });
  } else {
    const historyTrigger = Array.from(viewedBooksGrid.querySelectorAll(".book-card"))
      .find((card) => card.dataset.bookId === bookVariantSelect.value)
      ?.querySelector(".book-open-btn");
    (lastBookCardTrigger?.isConnected ? lastBookCardTrigger : historyTrigger)?.focus();
  }
  lastBookCardTrigger = null;
  startFeaturedCarousel();
}

function openLinkedBookFromHash() {
  if (!window.location.hash.startsWith("#book=")) return;
  const bookId = decodeURIComponent(window.location.hash.slice("#book=".length));
  const selectedBook = booksById.get(bookId) || legacyBookIds.get(bookId);
  if (!selectedBook) return;
  const group = catalogGroups.find((item) =>
    item.books.some((book) => book.id === selectedBook.id)
  );
  if (group) {
    openBookDetails(group, null, selectedBook.id);
  }
}

function addBookToCart(book) {
  if (!book || !book.inStock) return false;
  if ((cart.get(book.id) || 0) >= 99) {
    bookDetailsMessage.textContent = "Mỗi sản phẩm có thể thêm tối đa 99 cuốn.";
    bookDetailsMessage.classList.add("error");
    return false;
  }
  cart.set(book.id, (cart.get(book.id) || 0) + 1);
  saveCart();
  renderCart();
  bookDetailsMessage.classList.remove("error");
  bookDetailsMessage.textContent = `Đã thêm ${book.title} vào giỏ hàng.`;
  showAdminToast(`Đã thêm ${book.title} vào giỏ hàng.`);
  return true;
}

function handleBookGridClick(event) {
  const card = event.target.closest(".book-card");
  if (!card) return;
  const selectedBook = card.dataset.bookId ? booksById.get(card.dataset.bookId) : null;
  const group = selectedBook
    ? catalogGroups.find((item) => item.books.some((book) => book.id === selectedBook.id))
    : catalogGroups.find((item) => item.key === card.dataset.groupId);
  if (group) openBookDetails(group, card.querySelector(".book-open-btn"), selectedBook?.id || "");
}

bookGrid.addEventListener("click", handleBookGridClick);
homeBookGrid.addEventListener("click", handleBookGridClick);
viewedBooksGrid.addEventListener("click", handleBookGridClick);

bookDetailsCloseBtn.addEventListener("click", closeBookDetails);
bookDetailsBackdrop.addEventListener("click", (event) => {
  if (event.target === bookDetailsBackdrop) closeBookDetails();
});
bookVariantSelect.addEventListener("change", () => {
  updateBookDetails();
  const selectedBook = booksById.get(bookVariantSelect.value);
  if (selectedBook) recordViewedBook(selectedBook);
});
bookDetailsAddBtn.addEventListener("click", () => {
  addBookToCart(booksById.get(bookVariantSelect.value));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !bookDetailsBackdrop.hidden) closeBookDetails();
});

const debouncedFilterAndSortBooks = debounce(filterAndSortBooks, 120);
searchInput.addEventListener("input", debouncedFilterAndSortBooks);
authorSearchInput.addEventListener("input", debouncedFilterAndSortBooks);
homeSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchInput.value = homeSearchInput.value.trim();
  authorSearchInput.value = "";
  editionFilter.value = "all";
  stockFilter.value = "all";
  sortSelect.value = "featured";
  selectedCategory = "all";
  filterAndSortBooks();
  if (window.location.hash === "#category-page") updatePageView();
  else window.location.hash = "#category-page";
});
editionFilter.addEventListener("change", filterAndSortBooks);
stockFilter.addEventListener("change", filterAndSortBooks);
sortSelect.addEventListener("change", filterAndSortBooks);
categoryLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    searchInput.value = "";
    selectedCategory = link.dataset.category;
    filterAndSortBooks();
  });
});
categoryListToggle.addEventListener("click", () => {
  const isExpanded = categoryListToggle.getAttribute("aria-expanded") !== "true";
  categorySidebarList.hidden = !isExpanded;
  categoryListToggle.setAttribute("aria-expanded", String(isExpanded));
});
window.addEventListener("hashchange", () => {
  updatePageView();
  openLinkedBookFromHash();
});
updatePageView();
featuredPreviousButton.addEventListener("click", () => {
  showFeaturedSlide(currentFeaturedSlide - 1);
  startFeaturedCarousel();
});
featuredNextButton.addEventListener("click", () => {
  showFeaturedSlide(currentFeaturedSlide + 1);
  startFeaturedCarousel();
});
featuredCarousel.addEventListener("focusin", stopFeaturedCarousel);
featuredCarousel.addEventListener("focusout", () => window.setTimeout(startFeaturedCarousel, 0));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopFeaturedCarousel();
  else startFeaturedCarousel();
});
renderBookCards();

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("bookstore-cart") || "[]");
    if (!Array.isArray(savedCart)) throw new TypeError("Dữ liệu giỏ hàng không hợp lệ");
    return savedCart.reduce((items, item) => {
      const quantity = Number(item && item.quantity);
      if (item && typeof item.id === "string" && Number.isSafeInteger(quantity) && quantity > 0) {
        items.set(item.id, quantity);
      }
      return items;
    }, new Map());
  } catch (error) {
    console.error("Không thể đọc giỏ hàng đã lưu:", error);
    return new Map();
  }
}

function saveCart() {
  try {
    if (currentUser) {
      localStorage.removeItem("bookstore-cart");
      queueCartSync();
    } else {
      localStorage.setItem("bookstore-cart", JSON.stringify(
        Array.from(cart, ([id, quantity]) => ({ id, quantity }))
      ));
    }
  } catch (error) {
    console.error("Không thể lưu giỏ hàng:", error);
    window.alert("Không thể lưu giỏ hàng trên thiết bị này. Vui lòng kiểm tra cài đặt trình duyệt.");
  }
}

function setAccountMessage(message, isError = false) {
  accountMessage.textContent = message;
  accountMessage.classList.toggle("error", isError);
}

function setCartStatus(message, isError = false) {
  cartStatus.textContent = message;
  cartStatus.classList.toggle("error", isError);
}

function queueCartSync() {
  if (!supabaseClient || !currentUser) return;
  const userId = currentUser.id;
  const snapshot = Array.from(cart, ([book_id, quantity]) => ({ book_id, quantity }));
  cartSyncQueue = cartSyncQueue.then(async () => {
    if (!currentUser || currentUser.id !== userId) return;
    const { error: deleteError } = await supabaseClient
      .from("cart_items")
      .delete()
      .eq("user_id", userId);
    if (deleteError) throw deleteError;
    if (snapshot.length === 0) return;
    const { error: insertError } = await supabaseClient
      .from("cart_items")
      .upsert(snapshot.map((item) => ({ ...item, user_id: userId })), {
        onConflict: "user_id,book_id"
      });
    if (insertError) throw insertError;
  }).catch((error) => {
    console.error("Không thể đồng bộ giỏ hàng với Supabase:", error);
    setCartStatus("Không thể đồng bộ giỏ hàng lên tài khoản. Vui lòng thử lại.", true);
  });
}

async function restoreAccountCart(userId, guestCart) {
  const { data, error } = await supabaseClient
    .from("cart_items")
    .select("book_id, quantity")
    .eq("user_id", userId);
  if (error) throw error;

  if (data.length > 0) {
    cart = new Map(data
      .filter((item) => booksById.has(item.book_id) && Number.isSafeInteger(item.quantity))
      .map((item) => [item.book_id, item.quantity]));
  } else {
    cart = guestCart;
  }
  renderCart();
  saveCart();
}

async function loadProfile() {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("full_name, phone, address")
    .eq("id", currentUser.id)
    .maybeSingle();
  if (error) throw error;
  profileForm.elements.namedItem("full_name").value = data?.full_name || "";
  profileForm.elements.namedItem("phone").value = data?.phone || "";
  profileForm.elements.namedItem("address").value = data?.address || "";
}

async function loadOrderHistory() {
  const { data, error } = await supabaseClient
    .from("orders")
    .select("id, status, total, created_at, order_items(title, unit_price, quantity)")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;

  orderHistoryList.replaceChildren();
  if (data.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Bạn chưa có đơn hàng nào.";
    orderHistoryList.appendChild(empty);
    return;
  }

  const statusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipped: "Đang giao",
    completed: "Hoàn thành",
    cancelled: "Đã hủy"
  };
  data.forEach((order) => {
    const article = document.createElement("article");
    article.className = "order-history-item";
    const heading = document.createElement("strong");
    heading.textContent = `Đơn ${order.id.slice(0, 8)} · ${statusLabels[order.status] || order.status}`;
    const date = document.createElement("p");
    date.textContent = new Date(order.created_at).toLocaleString("vi-VN");
    const items = document.createElement("ul");
    order.order_items.forEach((orderItem) => {
      const item = document.createElement("li");
      item.textContent = `${orderItem.title} × ${orderItem.quantity} — ${formatPrice(orderItem.unit_price * orderItem.quantity)}`;
      items.appendChild(item);
    });
    const total = document.createElement("strong");
    total.textContent = `Tổng: ${formatPrice(order.total)}`;
    article.append(heading, date, items, total);
    orderHistoryList.appendChild(article);
  });
}

async function updateAdminVisibility() {
  adminToggleBtn.hidden = true;
  adminBannerToggleBtn.hidden = true;
  if (!supabaseClient || !currentUser) return false;
  const { data, error } = await supabaseClient.rpc("is_admin");
  if (error) throw error;
  const isAdmin = data === true;
  adminToggleBtn.hidden = !isAdmin;
  adminBannerToggleBtn.hidden = !isAdmin;
  return isAdmin;
}

function setAdminMessage(message, isError = false) {
  adminStatus.textContent = message;
  adminStatus.classList.toggle("error", isError);
}

function showAdminToast(message) {
  window.clearTimeout(adminToastDismissTimer);
  window.clearTimeout(adminToastHideTimer);
  adminToast.textContent = message;
  adminToast.hidden = false;
  adminToast.classList.add("visible");
  adminToastDismissTimer = window.setTimeout(() => {
    adminToast.classList.remove("visible");
    adminToastHideTimer = window.setTimeout(() => {
      adminToast.hidden = true;
    }, 180);
  }, 1800);
}

function setBookImportMessage(message, isError = false) {
  bookImportMessage.textContent = message;
  bookImportMessage.classList.toggle("error", isError);
}

function normalizeImportHeader(value) {
  return normalizeText(String(value ?? ""));
}

function getImportCell(row, columns, key) {
  const columnIndex = columns[key];
  return columnIndex === undefined ? "" : row[columnIndex] ?? "";
}

function parseImportPrice(value) {
  if (typeof value === "number") return value;
  const text = String(value ?? "")
    .trim()
    .replace(/(?:vnđ|vnd|₫)/gi, "")
    .replace(/\s/g, "");
  if (/^\d+$/.test(text)) return Number(text);
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(text)) {
    return Number(text.replace(/[.,]/g, ""));
  }
  return Number.NaN;
}

function parseImportStock(value) {
  if (value === "" || value === null || value === undefined) return true;
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  const normalized = normalizeImportHeader(value);
  if (["true", "1", "co", "con", "con hang"].includes(normalized)) return true;
  if (["false", "0", "khong", "het", "het hang"].includes(normalized)) return false;
  return null;
}

async function parseBookImportRows(sheetRows) {
  if (sheetRows.length < 2) throw new Error("File Excel cần có hàng tiêu đề và ít nhất một hàng truyện.");
  const headerAliases = new Map([
    ["id", "id"], ["ma sach", "id"],
    ["ten sach", "title"], ["ten truyen", "title"], ["title", "title"],
    ["tac gia", "author"], ["author", "author"],
    ["nxb", "publisher"], ["nha xuat ban", "publisher"], ["publisher", "publisher"],
    ["danh muc", "category"], ["category", "category"],
    ["gia", "price"], ["gia vnd", "price"], ["price", "price"],
    ["phien ban", "edition"], ["edition", "edition"],
    ["chi tiet phien ban", "edition_details"], ["qua tang chi tiet phien ban", "edition_details"], ["edition details", "edition_details"],
    ["mo ta", "description"], ["description", "description"],
    ["con hang", "in_stock"], ["con hang true false", "in_stock"], ["in stock", "in_stock"]
  ]);
  const columns = {};
  sheetRows[0].forEach((header, index) => {
    const key = headerAliases.get(normalizeImportHeader(header));
    if (!key) return;
    if (columns[key] !== undefined) throw new Error(`Cột "${String(header).trim()}" bị lặp trong hàng tiêu đề.`);
    columns[key] = index;
  });

  const requiredColumns = ["title", "author", "publisher", "category", "price", "edition"];
  const missingColumns = requiredColumns.filter((key) => columns[key] === undefined);
  if (missingColumns.length > 0) {
    throw new Error(`Thiếu cột bắt buộc: ${missingColumns.join(", ")}. Hãy tải mẫu Excel để xem tên cột chính xác.`);
  }

  const categories = new Map([
    ["manga", "manga"],
    ["light novel", "lightnovel"], ["lightnovel", "lightnovel"],
    ["detective", "detective"], ["trinh tham", "detective"], ["tieu thuyet trinh tham", "detective"],
    ["boxset", "boxset"]
  ]);
  const editions = new Map([
    ["regular", "regular"], ["ban thuong", "regular"],
    ["special", "special"], ["ban dac biet", "special"],
    ["limited", "limited"], ["ban gioi han", "limited"],
    ["boxset special", "boxset special"], ["boxset dac biet", "boxset special"]
  ]);
  const rows = [];
  const errors = [];

  sheetRows.slice(1).forEach((cells, index) => {
    if (!cells.some((cell) => String(cell ?? "").trim())) return;
    const rowNumber = index + 2;
    const rowErrors = [];
    const title = String(getImportCell(cells, columns, "title")).trim();
    const author = String(getImportCell(cells, columns, "author")).trim();
    const publisher = String(getImportCell(cells, columns, "publisher")).trim();
    const category = categories.get(normalizeImportHeader(getImportCell(cells, columns, "category")));
    const edition = editions.get(normalizeImportHeader(getImportCell(cells, columns, "edition")));
    const price = parseImportPrice(getImportCell(cells, columns, "price"));
    const inStock = parseImportStock(getImportCell(cells, columns, "in_stock"));
    const editionDetails = String(getImportCell(cells, columns, "edition_details")).trim();
    const description = String(getImportCell(cells, columns, "description")).trim();
    const providedId = String(getImportCell(cells, columns, "id")).trim();

    if (!title) rowErrors.push("thiếu Tên sách");
    if (!author) rowErrors.push("thiếu Tác giả");
    if (!publisher) rowErrors.push("thiếu Nhà xuất bản");
    if (!category) rowErrors.push("Danh mục không hợp lệ");
    if (!edition) rowErrors.push("Phiên bản không hợp lệ");
    if (!Number.isSafeInteger(price) || price <= 0) rowErrors.push("Giá phải là số nguyên dương");
    if (inStock === null) rowErrors.push("Còn hàng chỉ nhận TRUE/FALSE, Có/Không hoặc để trống");
    if (title.length > 240) rowErrors.push("Tên sách vượt quá 240 ký tự");
    if (author.length > 160) rowErrors.push("Tác giả vượt quá 160 ký tự");
    if (publisher.length > 160) rowErrors.push("Nhà xuất bản vượt quá 160 ký tự");
    if (editionDetails.length > 300) rowErrors.push("Chi tiết phiên bản vượt quá 300 ký tự");
    if (description.length > 2000) rowErrors.push("Mô tả vượt quá 2000 ký tự");
    if (providedId) rowErrors.push("ID do hệ thống tạo tự động; hãy để trống cột ID.");

    if (rowErrors.length > 0) {
      errors.push(`Dòng ${rowNumber}: ${rowErrors.join("; ")}`);
      return;
    }

    rows.push({
      rowNumber,
      book: {
        title,
        author,
        publisher,
        category,
        price,
        edition,
        edition_details: editionDetails,
        description,
        in_stock: inStock,
        is_active: true,
        updated_at: new Date().toISOString()
      }
    });
  });

  if (rows.length === 0 && errors.length === 0) {
    errors.push("Không tìm thấy hàng truyện nào trong file.");
  }

  return { rows, errors };
}

function renderBookImportPreview(rows, errors) {
  bookImportPreview.hidden = false;
  bookImportSummary.textContent = errors.length > 0
    ? `${rows.length} dòng hợp lệ, ${errors.length} lỗi. Không thể nhập file có lỗi.`
    : `Có ${rows.length} truyện hợp lệ${rows.length > 10 ? " (chỉ xem trước 10 dòng đầu)" : ""}.`;
  bookImportErrors.replaceChildren(...errors.slice(0, 20).map((message) => {
    const item = document.createElement("li");
    item.textContent = message;
    return item;
  }));
  if (errors.length > 20) {
    const more = document.createElement("li");
    more.textContent = `Còn ${errors.length - 20} lỗi khác.`;
    bookImportErrors.appendChild(more);
  }
  bookImportErrors.hidden = errors.length === 0;
  bookImportPreviewBody.replaceChildren(...rows.slice(0, 10).map(({ book }) => {
    const row = document.createElement("tr");
    [book.title, book.author, book.category, formatPrice(book.price), book.edition].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    return row;
  }));
  pendingBookImports = errors.length === 0 ? rows.map(({ book }) => book) : [];
  bookImportSubmitBtn.disabled = pendingBookImports.length === 0;
}

async function downloadBookImportTemplate() {
  const XLSX = await ensureSheetJsLoaded();
  const worksheet = XLSX.utils.aoa_to_sheet([[
    "Tên sách", "Tác giả", "Nhà xuất bản", "Danh mục", "Giá (VNĐ)", "Phiên bản",
    "Chi tiết phiên bản", "Mô tả", "Còn hàng (TRUE/FALSE)"
  ]]);
  worksheet["!cols"] = [{ wch: 32 }, { wch: 22 }, { wch: 24 }, { wch: 18 }, { wch: 14 }, { wch: 20 }, { wch: 32 }, { wch: 50 }, { wch: 22 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sach truyen");
  XLSX.writeFile(workbook, "mau-nhap-truyen.xlsx");
}

function updateImagePreviewElement(previewElement, previousObjectUrl, imageUrl, isObjectUrl = false) {
  if (previousObjectUrl) URL.revokeObjectURL(previousObjectUrl);
  previewElement.hidden = !imageUrl;
  if (imageUrl) previewElement.src = imageUrl;
  else previewElement.removeAttribute("src");
  return isObjectUrl ? imageUrl : "";
}

function validateSelectedImageFile(file) {
  if (!bookImageExtensions.has(file.type)) {
    return "Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.";
  }
  if (file.size === 0 || file.size > maxBookImageSize) {
    return "Ảnh phải có dung lượng lớn hơn 0 và không vượt quá 5 MB.";
  }
  return "";
}

function setBookImagePreview(imageUrl, isObjectUrl = false) {
  bookImagePreviewObjectUrl = updateImagePreviewElement(
    bookImagePreview,
    bookImagePreviewObjectUrl,
    imageUrl,
    isObjectUrl
  );
}

function setBookImageState(imageUrl = "") {
  selectedBookImage = null;
  currentBookImageUrl = imageUrl;
  bookImageValidationError = "";
  bookImageInput.value = "";
  bookImageStatus.textContent = imageUrl
    ? "Đã có ảnh bìa. Chọn ảnh khác để thay thế."
    : "JPG, PNG hoặc WebP; tối đa 5 MB.";
  setBookImagePreview(imageUrl);
}

function handleBookImageChange() {
  const file = bookImageInput.files[0];
  if (!file) return;

  const errorMessage = validateSelectedImageFile(file);
  if (errorMessage) {
    bookImageInput.value = "";
    selectedBookImage = null;
    bookImageValidationError = errorMessage;
    bookImageStatus.textContent = errorMessage;
    setBookImagePreview(currentBookImageUrl);
    return;
  }

  selectedBookImage = file;
  bookImageValidationError = "";
  bookImageStatus.textContent = `Đã chọn ảnh: ${file.name}`;
  setBookImagePreview(URL.createObjectURL(file), true);
}

function createStorageObjectId() {
  return window.crypto.randomUUID
    ? window.crypto.randomUUID()
    : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

async function uploadStorageImage(folder, file, invalidMessage) {
  const extension = bookImageExtensions.get(file.type);
  if (!extension || file.size === 0 || file.size > maxBookImageSize) {
    throw new Error(invalidMessage);
  }

  const path = `${folder}/${createStorageObjectId()}.${extension}`;
  const storage = supabaseClient.storage.from("book-covers");
  const { error } = await storage.upload(path, file, {
    cacheControl: "0",
    contentType: file.type,
    upsert: false
  });
  if (error) throw error;
  const { data } = storage.getPublicUrl(path);
  return { path, url: data.publicUrl };
}

function uploadBookImage(file) {
  return uploadStorageImage(
    "covers",
    file,
    "Ảnh không hợp lệ hoặc dung lượng không nằm trong khoảng 1 byte đến 5 MB."
  );
}

function getBookCoverStoragePath(imageUrl) {
  if (!imageUrl || !supabaseConfig?.url) return "";
  try {
    const image = new URL(imageUrl);
    const project = new URL(supabaseConfig.url);
    const prefix = "/storage/v1/object/public/book-covers/";
    if (image.origin !== project.origin || !image.pathname.startsWith(prefix)) return "";
    return decodeURIComponent(image.pathname.slice(prefix.length));
  } catch {
    return "";
  }
}

function setAdminBannerStatus(message, isError = false) {
  adminBannerStatus.textContent = message;
  adminBannerStatus.classList.toggle("error", isError);
}

function setAdminBannerImagePreview(imageUrl, isObjectUrl = false) {
  bannerImagePreviewObjectUrl = updateImagePreviewElement(
    adminBannerImagePreview,
    bannerImagePreviewObjectUrl,
    imageUrl,
    isObjectUrl
  );
}

function setAdminBannerArtworkImagePreview(imageUrl, isObjectUrl = false) {
  bannerArtworkImagePreviewObjectUrl = updateImagePreviewElement(
    adminBannerArtworkImagePreview,
    bannerArtworkImagePreviewObjectUrl,
    imageUrl,
    isObjectUrl
  );
}

function updateAdminBannerArtworkControls() {
  const isImage = adminBannerArtworkType.value === "image";
  adminBannerArtworkImageLabel.hidden = !isImage;
  adminBannerArtworkImageInput.disabled = !isImage;
  adminBannerArtworkImageInput.required = isImage && !currentBannerArtworkImageUrl && !selectedBannerArtworkImage;
}

function updateAdminBannerDestinationControls() {
  const isUrl = adminBannerDestinationType.value === "url";
  adminBannerDestinationIdLabel.hidden = isUrl;
  adminBannerDestinationId.disabled = isUrl;
  adminBannerDestinationId.required = !isUrl;
  adminBannerDestinationUrlLabel.hidden = !isUrl;
  adminBannerDestinationUrl.disabled = !isUrl;
  adminBannerDestinationUrl.required = isUrl;
}

function populateAdminBannerDestinations(selectedId = "") {
  const destinationType = adminBannerDestinationType.value;
  adminBannerDestinationId.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = destinationType === "series" ? "Chọn truyện" : "Chọn tập truyện";
  adminBannerDestinationId.appendChild(placeholder);

  const destinations = destinationType === "series"
    ? adminSeriesRows.map((series) => ({
      id: series.id,
      title: series.title,
      status: getAdminSeriesBooks(series.id).some((book) => book.is_active) ? "" : " (đã ẩn)"
    }))
    : destinationType === "book"
      ? adminCatalogRows.map((book) => ({
        id: book.id,
        title: book.title,
        status: book.is_active ? "" : " (đã ẩn)"
      }))
      : [];
  destinations.forEach((destination) => {
    const option = document.createElement("option");
    option.value = destination.id;
    option.textContent = `${destination.title}${destination.status}`;
    adminBannerDestinationId.appendChild(option);
  });
  adminBannerDestinationId.value = selectedId;
}

function resetAdminBannerForm() {
  adminBannerForm.reset();
  adminBannerForm.hidden = true;
  selectedBannerImage = null;
  currentBannerImageUrl = "";
  bannerImageValidationError = "";
  selectedBannerArtworkImage = null;
  currentBannerArtworkImageUrl = "";
  bannerArtworkImageValidationError = "";
  adminBannerImageInput.value = "";
  adminBannerArtworkImageInput.value = "";
  adminBannerImageStatus.textContent = "Chưa chọn ảnh nền.";
  adminBannerArtworkImageStatus.textContent = "Chưa chọn ảnh riêng.";
  setAdminBannerImagePreview("");
  setAdminBannerArtworkImagePreview("");
  populateAdminBannerDestinations();
  updateAdminBannerArtworkControls();
  updateAdminBannerDestinationControls();
  setAdminBannerStatus("");
}

function startAddingAdminBanner() {
  resetAdminBannerForm();
  adminBannerForm.hidden = false;
  const nextOrder = adminBanners.length === 0
    ? 0
    : Math.max(...adminBanners.map((banner) => Number(banner.sort_order) || 0)) + 1;
  adminBannerForm.elements.namedItem("sort_order").value = String(nextOrder);
  adminBannerForm.scrollIntoView({ behavior: "smooth", block: "start" });
  adminBannerForm.elements.namedItem("title").focus();
}

function startEditingAdminBanner(banner) {
  resetAdminBannerForm();
  adminBannerForm.hidden = false;
  adminBannerForm.elements.namedItem("id").value = banner.id;
  adminBannerForm.elements.namedItem("title").value = banner.title;
  adminBannerForm.elements.namedItem("description").value = banner.description || "";
  adminBannerForm.elements.namedItem("button_text").value = banner.button_text || "Xem chi tiết";
  adminBannerForm.elements.namedItem("sort_order").value = String(banner.sort_order);
  adminBannerForm.elements.namedItem("is_active").checked = banner.is_active;
  adminBannerForm.elements.namedItem("text_effects_enabled").checked = banner.text_effects_enabled !== false;
  adminBannerForm.elements.namedItem("destination_type").value = banner.destination_type;
  adminBannerArtworkType.value = banner.artwork_type || "latest_volume";
  populateAdminBannerDestinations(banner.destination_id);
  adminBannerDestinationUrl.value = banner.destination_url || "";
  currentBannerImageUrl = banner.image_url || "";
  currentBannerArtworkImageUrl = banner.artwork_image_url || "";
  adminBannerImageStatus.textContent = currentBannerImageUrl ? "Đang dùng ảnh nền hiện tại." : "Chưa có ảnh nền.";
  adminBannerArtworkImageStatus.textContent = currentBannerArtworkImageUrl
    ? "Đang dùng ảnh riêng hiện tại."
    : "Chưa chọn ảnh riêng.";
  setAdminBannerImagePreview(currentBannerImageUrl);
  setAdminBannerArtworkImagePreview(currentBannerArtworkImageUrl);
  updateAdminBannerArtworkControls();
  updateAdminBannerDestinationControls();
  setAdminBannerStatus("");
  adminBannerForm.scrollIntoView({ behavior: "smooth", block: "start" });
  adminBannerForm.elements.namedItem("title").focus();
}

function handleAdminBannerImageChange() {
  const file = adminBannerImageInput.files[0];
  if (!file) return;
  const errorMessage = validateSelectedImageFile(file);
  if (errorMessage) {
    adminBannerImageInput.value = "";
    selectedBannerImage = null;
    bannerImageValidationError = errorMessage;
    adminBannerImageStatus.textContent = errorMessage;
    setAdminBannerImagePreview(currentBannerImageUrl);
    return;
  }
  selectedBannerImage = file;
  bannerImageValidationError = "";
  adminBannerImageStatus.textContent = `Đã chọn ảnh: ${file.name}`;
  setAdminBannerImagePreview(URL.createObjectURL(file), true);
}

function handleAdminBannerArtworkImageChange() {
  const file = adminBannerArtworkImageInput.files[0];
  if (!file) return;
  const errorMessage = validateSelectedImageFile(file);
  if (errorMessage) {
    adminBannerArtworkImageInput.value = "";
    selectedBannerArtworkImage = null;
    bannerArtworkImageValidationError = errorMessage;
    adminBannerArtworkImageStatus.textContent = errorMessage;
    setAdminBannerArtworkImagePreview(currentBannerArtworkImageUrl);
    updateAdminBannerArtworkControls();
    return;
  }
  selectedBannerArtworkImage = file;
  bannerArtworkImageValidationError = "";
  adminBannerArtworkImageStatus.textContent = `Đã chọn ảnh: ${file.name}`;
  setAdminBannerArtworkImagePreview(URL.createObjectURL(file), true);
  updateAdminBannerArtworkControls();
}

function uploadBannerImage(file) {
  return uploadStorageImage(
    "banners",
    file,
    "Ảnh nền banner không hợp lệ hoặc dung lượng vượt quá 5 MB."
  );
}

async function removeBannerImage(imageUrl) {
  const path = getBookCoverStoragePath(imageUrl);
  if (!path) return;
  const { error } = await supabaseClient.storage.from("book-covers").remove([path]);
  if (error) throw error;
}

function renderAdminBannerList() {
  adminBannerList.replaceChildren();
  const orderedBanners = [...adminBanners].sort((a, b) =>
    Number(a.sort_order) - Number(b.sort_order)
    || a.title.localeCompare(b.title, "vi")
  );
  if (orderedBanners.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Chưa có banner. Chọn “Thêm banner” để tạo banner đầu tiên.";
    adminBannerList.appendChild(empty);
    return;
  }

  orderedBanners.forEach((banner) => {
    const row = document.createElement("article");
    row.className = "admin-banner-row";
    if (banner.image_url) {
      const image = document.createElement("img");
      image.className = "admin-banner-thumbnail";
      image.src = banner.image_url;
      image.alt = "";
      image.loading = "lazy";
      row.appendChild(image);
    } else {
      const noImage = document.createElement("span");
      noImage.className = "admin-banner-thumbnail admin-banner-thumbnail--empty";
      noImage.textContent = "Chưa có ảnh";
      row.appendChild(noImage);
    }

    const details = document.createElement("div");
    details.className = "admin-banner-details";
    const title = document.createElement("strong");
    title.textContent = banner.title;
    const status = document.createElement("p");
    status.textContent = `Thứ tự ${banner.sort_order} · ${banner.is_active ? "Đang hiển thị" : "Đã ẩn"}`;
    details.append(title, status);

    const actions = document.createElement("div");
    actions.className = "admin-banner-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "admin-series-action";
    editButton.textContent = "Sửa";
    editButton.addEventListener("click", () => startEditingAdminBanner(banner));
    const visibilityButton = document.createElement("button");
    visibilityButton.type = "button";
    visibilityButton.className = "admin-series-action";
    visibilityButton.textContent = banner.is_active ? "Ẩn" : "Hiện";
    visibilityButton.addEventListener("click", async () => {
      visibilityButton.disabled = true;
      setAdminBannerStatus("Đang cập nhật trạng thái banner...");
      try {
        const { error } = await supabaseClient
          .from("homepage_banners")
          .update({ is_active: !banner.is_active, updated_at: new Date().toISOString() })
          .eq("id", banner.id);
        if (error) throw error;
        await refreshAdminBanners();
        setAdminBannerStatus("");
        showAdminToast(banner.is_active ? "Đã ẩn banner." : "Đã hiển thị banner.");
      } catch (error) {
        console.error("Không thể cập nhật banner:", error);
        setAdminBannerStatus(`Không thể cập nhật banner: ${error.message}`, true);
        visibilityButton.disabled = false;
      }
    });
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "admin-series-action admin-series-delete";
    deleteButton.textContent = "Xóa";
    deleteButton.setAttribute("aria-label", `Xóa banner ${banner.title}`);
    deleteButton.addEventListener("click", () => deleteAdminBanner(banner, deleteButton));
    actions.append(editButton, visibilityButton, deleteButton);
    row.append(details, actions);
    adminBannerList.appendChild(row);
  });
}

async function deleteAdminBanner(banner, button) {
  if (!supabaseClient || !currentUser || currentUserIsAdmin !== true) {
    setAdminBannerStatus("Bạn cần đăng nhập bằng tài khoản admin để quản lý banner.", true);
    return;
  }
  if (!window.confirm(`Xóa vĩnh viễn banner “${banner.title}”?`)) return;

  button.disabled = true;
  setAdminBannerStatus("Đang xóa banner...");
  try {
    const { data, error } = await supabaseClient
      .from("homepage_banners")
      .delete()
      .eq("id", banner.id)
      .select("id");
    if (error) throw error;
    if (!data?.some((row) => row.id === banner.id)) {
      throw new Error("Không tìm thấy banner hoặc bạn không có quyền xóa.");
    }
  } catch (error) {
    console.error("Không thể xóa banner:", error);
    setAdminBannerStatus(`Không thể xóa banner: ${error.message}`, true);
    button.disabled = false;
    return;
  }

  if (adminBannerForm.elements.namedItem("id").value === banner.id) {
    resetAdminBannerForm();
  }

  const cleanupWarnings = [];
  const imageUrls = new Set([banner.image_url, banner.artwork_image_url].filter(Boolean));
  for (const imageUrl of imageUrls) {
    const isUsedByAnotherBanner = adminBanners.some((otherBanner) =>
      otherBanner.id !== banner.id
      && [otherBanner.image_url, otherBanner.artwork_image_url].includes(imageUrl)
    );
    if (isUsedByAnotherBanner) continue;
    try {
      await removeBannerImage(imageUrl);
    } catch (error) {
      console.error("Đã xóa banner nhưng không thể dọn ảnh:", error);
      cleanupWarnings.push(error.message);
    }
  }

  try {
    await refreshAdminBanners();
  } catch (error) {
    console.error("Đã xóa banner nhưng không thể tải lại danh sách:", error);
    setAdminBannerStatus(`Đã xóa banner nhưng không thể tải lại danh sách: ${error.message}`, true);
    return;
  }
  if (cleanupWarnings.length > 0) {
    setAdminBannerStatus(`Đã xóa banner nhưng không thể dọn ảnh: ${cleanupWarnings.join("; ")}`, true);
  } else {
    setAdminBannerStatus("");
  }
  showAdminToast("Đã xóa banner.");
}

async function refreshAdminBanners() {
  const { data, error } = await supabaseClient
    .from("homepage_banners")
    .select("id, title, description, image_url, artwork_type, artwork_image_url, text_effects_enabled, button_text, destination_type, destination_id, destination_url, sort_order, is_active, created_at")
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  adminBanners = data || [];
  homepageBanners = adminBanners.filter((banner) => banner.is_active);
  renderAdminBannerList();
  populateAdminBannerDestinations(adminBannerDestinationId.value);
  updateAdminBannerDestinationControls();
  featuredCarouselStatus.hidden = true;
  featuredCarouselStatus.textContent = "";
  renderFeaturedCarousel();
}

async function submitAdminBanner(event) {
  event.preventDefault();
  if (!supabaseClient || !currentUser || currentUserIsAdmin !== true) {
    setAdminBannerStatus("Bạn cần đăng nhập bằng tài khoản admin để quản lý banner.", true);
    return;
  }
  const artworkType = adminBannerArtworkType.value;
  if (bannerImageValidationError) {
    setAdminBannerStatus(bannerImageValidationError, true);
    return;
  }
  if (artworkType === "image" && bannerArtworkImageValidationError) {
    setAdminBannerStatus(bannerArtworkImageValidationError, true);
    return;
  }
  if (!["latest_volume", "image", "hidden"].includes(artworkType)) {
    setAdminBannerStatus("Nội dung ô bên phải không hợp lệ.", true);
    return;
  }
  if (artworkType === "image" && !currentBannerArtworkImageUrl && !selectedBannerArtworkImage) {
    setAdminBannerStatus("Hãy chọn ảnh riêng để hiển thị trong ô bên phải.", true);
    return;
  }

  const formData = new FormData(adminBannerForm);
  const existingId = String(formData.get("id") || "");
  const destinationType = String(formData.get("destination_type") || "");
  const destinationId = String(formData.get("destination_id") || "");
  const destinationUrl = String(formData.get("destination_url") || "").trim();
  const sortOrder = Number(formData.get("sort_order"));
  const title = String(formData.get("title") || "").trim();
  const buttonText = String(formData.get("button_text") || "").trim();
  const description = String(formData.get("description") || "").trim();
  if (!title || !buttonText) {
    setAdminBannerStatus("Vui lòng nhập tiêu đề và chữ trên nút.", true);
    return;
  }
  if (!Number.isSafeInteger(sortOrder) || sortOrder < 0) {
    setAdminBannerStatus("Thứ tự hiển thị phải là số nguyên không âm.", true);
    return;
  }
  if (!["series", "book", "url"].includes(destinationType)) {
    setAdminBannerStatus("Loại liên kết không hợp lệ.", true);
    return;
  }
  if (destinationType === "series" && !adminSeriesRows.some((series) => series.id === destinationId)) {
    setAdminBannerStatus("Hãy chọn truyện làm đích đến.", true);
    return;
  }
  if (destinationType === "book" && !adminCatalogRows.some((book) => book.id === destinationId)) {
    setAdminBannerStatus("Hãy chọn tập truyện làm đích đến.", true);
    return;
  }
  if (destinationType === "url") {
    let url;
    try {
      url = new URL(destinationUrl);
    } catch (error) {
      setAdminBannerStatus("Đường dẫn phải là URL đầy đủ bắt đầu bằng HTTP hoặc HTTPS.", true);
      return;
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      setAdminBannerStatus("Chỉ chấp nhận đường dẫn HTTP hoặc HTTPS.", true);
      return;
    }
  }

  const previousBanner = adminBanners.find((banner) => banner.id === existingId);
  const oldImageUrl = previousBanner?.image_url || "";
  const oldArtworkImageUrl = previousBanner?.artwork_image_url || "";
  const submitButton = adminBannerForm.querySelector('button[type="submit"]');
  let uploadedImage = null;
  let uploadedArtworkImage = null;
  let writeCompleted = false;
  submitButton.disabled = true;
  const isUploadingImage = selectedBannerImage
    || (artworkType === "image" && selectedBannerArtworkImage);
  setAdminBannerStatus(
    isUploadingImage
      ? "Đang tải ảnh lên và lưu banner..."
      : "Đang lưu banner..."
  );
  try {
    const [uploadedBg, uploadedArt] = await Promise.all([
      selectedBannerImage ? uploadBannerImage(selectedBannerImage) : Promise.resolve(null),
      artworkType === "image" && selectedBannerArtworkImage
        ? uploadBannerImage(selectedBannerArtworkImage)
        : Promise.resolve(null)
    ]);
    uploadedImage = uploadedBg;
    uploadedArtworkImage = uploadedArt;
    const imageUrl = uploadedImage ? uploadedImage.url : currentBannerImageUrl;
    const artworkImageUrl = uploadedArtworkImage ? uploadedArtworkImage.url : currentBannerArtworkImageUrl;
    const banner = {
      id: existingId || `banner_${createStorageObjectId()}`,
      title,
      description,
      image_url: imageUrl,
      artwork_type: artworkType,
      artwork_image_url: artworkImageUrl,
      text_effects_enabled: adminBannerForm.elements.namedItem("text_effects_enabled").checked,
      button_text: buttonText,
      destination_type: destinationType,
      destination_id: destinationType === "url" ? "" : destinationId,
      destination_url: destinationType === "url" ? destinationUrl : "",
      sort_order: sortOrder,
      is_active: adminBannerForm.elements.namedItem("is_active").checked,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabaseClient
      .from("homepage_banners")
      .upsert(banner, { onConflict: "id" });
    if (error) throw error;
    writeCompleted = true;

    let cleanupWarning = "";
    if (oldImageUrl && oldImageUrl !== imageUrl) {
      try {
        await removeBannerImage(oldImageUrl);
      } catch (cleanupError) {
        console.error("Đã lưu banner nhưng không thể dọn ảnh cũ:", cleanupError);
        cleanupWarning = ` Banner đã lưu nhưng không thể xóa ảnh cũ: ${cleanupError.message}`;
      }
    }
    if (oldArtworkImageUrl && oldArtworkImageUrl !== artworkImageUrl) {
      try {
        await removeBannerImage(oldArtworkImageUrl);
      } catch (cleanupError) {
        console.error("Đã lưu banner nhưng không thể dọn ảnh riêng cũ:", cleanupError);
        cleanupWarning += ` Không thể xóa ảnh riêng cũ: ${cleanupError.message}`;
      }
    }
    resetAdminBannerForm();
    try {
      await refreshAdminBanners();
    } catch (refreshError) {
      console.error("Đã lưu banner nhưng không thể tải lại danh sách:", refreshError);
      setAdminBannerStatus(`Đã lưu banner nhưng không thể tải lại danh sách: ${refreshError.message}${cleanupWarning}`, true);
      return;
    }
    setAdminBannerStatus(cleanupWarning ? cleanupWarning.trim() : "");
    showAdminToast(existingId ? "Đã cập nhật banner." : "Đã thêm banner.");
  } catch (error) {
    console.error("Không thể lưu banner:", error);
    let message = error.message;
    if (uploadedImage && !writeCompleted) {
      try {
        await removeBannerImage(uploadedImage.url);
      } catch (cleanupError) {
        console.error("Không thể dọn ảnh banner vừa tải lên:", cleanupError);
        message += ` Không thể dọn ảnh vừa tải lên: ${cleanupError.message}`;
      }
    }
    if (uploadedArtworkImage && !writeCompleted) {
      try {
        await removeBannerImage(uploadedArtworkImage.url);
      } catch (cleanupError) {
        console.error("Không thể dọn ảnh riêng vừa tải lên:", cleanupError);
        message += ` Không thể dọn ảnh riêng vừa tải lên: ${cleanupError.message}`;
      }
    }
    setAdminBannerStatus(`Không thể lưu banner: ${message}`, true);
  } finally {
    submitButton.disabled = false;
  }
}

function setVolumeFormFieldsVisible(isVisible) {
  bookAdminForm.querySelectorAll(".admin-volume-only").forEach((label) => {
    label.hidden = !isVisible;
    label.querySelectorAll("input, select, textarea").forEach((field) => {
      field.disabled = !isVisible;
    });
  });
}

function setSeriesDescriptionVisible(isVisible) {
  const field = bookAdminForm.elements.namedItem("description");
  const label = field.closest("label");
  label.hidden = !isVisible;
  field.disabled = !isVisible;
}

function resetBookAdminForm() {
  bookAdminForm.reset();
  setBookImageState();
  setVolumeFormFieldsVisible(false);
  setSeriesDescriptionVisible(true);
  adminBookFormMode = "new-story";
  adminBookFormSeriesId = "";
  bookAdminForm.elements.namedItem("id").value = "";
  bookAdminForm.elements.namedItem("series_id").value = "";
  bookAdminForm.elements.namedItem("in_stock").checked = true;
  cancelBookEditBtn.hidden = true;
  bookAdminFormTitle.textContent = "Thêm truyện mới";
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Thêm truyện mới";
  cancelBookEditBtn.textContent = "Hủy chỉnh sửa";
}

function editBookInAdminForm(book) {
  setVolumeFormFieldsVisible(true);
  setSeriesDescriptionVisible(false);
  setBookImageState(book.image_url || "");
  adminBookFormMode = "edit-volume";
  adminBookFormSeriesId = book.series_id || "";
  bookAdminForm.elements.namedItem("id").value = book.id;
  bookAdminForm.elements.namedItem("series_id").value = book.series_id || "";
  bookAdminForm.elements.namedItem("title").value = book.title;
  bookAdminForm.elements.namedItem("author").value = book.author || "";
  bookAdminForm.elements.namedItem("publisher").value = book.publisher || "";
  bookAdminForm.elements.namedItem("category").value = book.category || "manga";
  bookAdminForm.elements.namedItem("price").value = String(book.price);
  bookAdminForm.elements.namedItem("edition").value = book.edition || "regular";
  bookAdminForm.elements.namedItem("edition_details").value = book.edition_details || "";
  bookAdminForm.elements.namedItem("description").value = book.description || "";
  bookAdminForm.elements.namedItem("in_stock").checked = book.in_stock;
  cancelBookEditBtn.hidden = false;
  cancelBookEditBtn.textContent = "Hủy chỉnh sửa";
  bookAdminFormTitle.textContent = "Chỉnh sửa tập";
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Lưu thay đổi tập";
  bookAdminForm.elements.namedItem("title").focus();
}

function getAdminSeriesBooks(seriesId) {
  const series = adminSeriesRows.find((row) => row.id === seriesId);
  return adminCatalogRows.filter((book) => book.series_id
    ? book.series_id === seriesId
    : normalizeText(getSeriesTitle(book.title) || book.title) === (series?.series_key || seriesId)
  );
}

function startAddingSeriesVolume(group) {
  const seriesBooks = getAdminSeriesBooks(group.id);
  const sourceBook = seriesBooks[0];
  const highestVolume = seriesBooks.reduce((highest, book) =>
    Math.max(highest, getVolumeNumber(book.title) || 0), 0
  );
  const nextVolume = highestVolume + 1;
  resetBookAdminForm();
  setVolumeFormFieldsVisible(true);
  setSeriesDescriptionVisible(false);
  adminBookFormMode = "new-volume";
  adminBookFormSeriesId = group.id;
  bookAdminForm.elements.namedItem("series_id").value = group.id;
  bookAdminForm.elements.namedItem("title").value = `${group.title} - Tập ${nextVolume}`;
  bookAdminForm.elements.namedItem("author").value = group.author || sourceBook?.author || "";
  bookAdminForm.elements.namedItem("publisher").value = group.publisher || sourceBook?.publisher || "";
  bookAdminForm.elements.namedItem("category").value = group.category || sourceBook?.category || "manga";
  bookAdminForm.elements.namedItem("price").value = sourceBook ? String(sourceBook.price) : "";
  bookAdminForm.elements.namedItem("edition").value = sourceBook?.edition || "regular";
  bookAdminForm.elements.namedItem("edition_details").value = "";
  bookAdminForm.elements.namedItem("description").value = group.description || sourceBook?.description || "";
  bookAdminForm.elements.namedItem("in_stock").checked = true;
  cancelBookEditBtn.hidden = false;
  cancelBookEditBtn.textContent = "Hủy thêm tập";
  bookAdminFormTitle.textContent = `Thêm tập mới cho ${group.title}`;
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Thêm tập mới";
  setAdminMessage("");
  bookAdminForm.scrollIntoView({ behavior: "smooth", block: "start" });
  bookAdminForm.elements.namedItem("title").focus();
}

function startEditingSeries(group) {
  resetBookAdminForm();
  adminBookFormMode = "edit-series";
  adminBookFormSeriesId = group.id;
  bookAdminForm.elements.namedItem("title").value = group.title;
  bookAdminForm.elements.namedItem("author").value = group.author || "";
  bookAdminForm.elements.namedItem("publisher").value = group.publisher || "";
  bookAdminForm.elements.namedItem("category").value = group.category || "manga";
  bookAdminForm.elements.namedItem("description").value = group.description || "";
  cancelBookEditBtn.hidden = false;
  cancelBookEditBtn.textContent = "Hủy chỉnh sửa";
  bookAdminFormTitle.textContent = "Sửa thông tin truyện";
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Lưu thông tin truyện";
  setAdminMessage("");
  bookAdminForm.scrollIntoView({ behavior: "smooth", block: "start" });
  bookAdminForm.elements.namedItem("title").focus();
}

async function saveAdminSeriesDetails(formData, seriesId) {
  const seriesTitle = String(formData.get("title") || "").trim();
  const author = String(formData.get("author") || "").trim();
  const publisher = String(formData.get("publisher") || "").trim();
  const category = String(formData.get("category") || "");
  const description = String(formData.get("description") || "").trim();
  if (!seriesTitle || !author || !publisher) {
    throw new Error("Vui lòng nhập tên truyện, tác giả và nhà xuất bản.");
  }
  if (seriesTitle.length > 240 || author.length > 160 || publisher.length > 160 || description.length > 2000) {
    throw new Error("Thông tin truyện vượt quá độ dài cho phép.");
  }
  const { data, error } = await supabaseClient.rpc("update_book_series", {
    p_series_id: seriesId,
    p_title: seriesTitle,
    p_author: author,
    p_publisher: publisher,
    p_category: category,
    p_description: description
  });
  if (error) throw error;
  return Number(data) || 0;
}

async function deleteAdminSeries(group) {
  const seriesBooks = getAdminSeriesBooks(group.id);
  if (seriesBooks.some((book) => book.is_active)) {
    setAdminMessage("Ẩn hết các tập trong truyện trước khi xóa truyện.", true);
    return;
  }
  const confirmed = window.confirm(
    `Xóa vĩnh viễn “${group.title}” cùng ${seriesBooks.length} tập? Lịch sử đơn hàng vẫn được giữ; các tập bị xóa khỏi danh mục và giỏ hàng đã lưu.`
  );
  if (!confirmed) return;

  setAdminMessage("Đang xóa truyện...");
  let deletedCount;
  try {
    const { data, error } = await supabaseClient.rpc("delete_hidden_book_series", {
      p_series_id: group.id
    });
    if (error) throw error;
    deletedCount = Number(data) || seriesBooks.length;
  } catch (error) {
    console.error("Không thể xóa truyện:", error);
    setAdminMessage(`Không thể xóa truyện: ${error.message}`, true);
    return;
  }

  try {
    await refreshAdminCatalog();
  } catch (error) {
    console.error("Đã xóa truyện nhưng không thể tải lại danh sách:", error);
    setAdminMessage("Đã xóa truyện nhưng không tải lại được danh sách. Hãy đóng rồi mở lại trang quản trị.", true);
    return;
  }
  setAdminMessage("");
  showAdminToast(deletedCount > 0 ? `Đã xóa truyện và ${deletedCount} tập.` : "Đã xóa truyện.");
}

function renderAdminBookList(rows, seriesRows = null) {
  adminCatalogRows = rows;
  adminSeriesRows = (seriesRows || groupBooksBySeries(rows).map((group) => ({
    id: group.key,
    series_key: group.key,
    title: group.title,
    author: group.author,
    publisher: group.publisher,
    category: group.category,
    description: "",
    books: group.books
  }))).map((series) => {
    const seriesBooks = rows.filter((book) => book.series_id
      ? book.series_id === series.id
      : normalizeText(getSeriesTitle(book.title) || book.title) === (series.series_key || series.id)
    );
    const searchText = normalizeText([
      series.title,
      series.author,
      series.publisher,
      series.id,
      ...seriesBooks.map((book) => `${book.title} ${book.author} ${book.publisher} ${book.id}`)
    ].join(" "));
    return {
      ...series,
      _books: seriesBooks,
      _searchText: searchText
    };
  });
  applyAdminBookFilters();
}

function applyAdminBookFilters() {
  adminBookList.replaceChildren();
  const query = normalizeText(adminBookSearch.value);
  const category = adminBookCategoryFilter.value;
  const visibility = adminBookVisibilityFilter.value;
  const stock = adminBookStockFilter.value;
  const groups = adminSeriesRows.map((series) => {
    const seriesBooks = series._books || getAdminSeriesBooks(series.id);
    const filteredBooks = seriesBooks.filter((book) =>
      (visibility === "all" || (visibility === "active" ? book.is_active : !book.is_active))
      && (stock === "all" || (stock === "in-stock" ? book.in_stock : !book.in_stock))
    );
    const searchText = series._searchText ?? "";
    const categoryMatches = category === "all"
      || series.category === category
      || seriesBooks.some((book) => book.category === category);
    if ((query && !searchText.includes(query))
      || !categoryMatches
      || (seriesBooks.length > 0 && filteredBooks.length === 0)) {
      return null;
    }
    return {
      ...series,
      key: series.id,
      books: filteredBooks,
      totalBookCount: seriesBooks.length
    };
  }).filter(Boolean)
    .sort((left, right) => left.title.localeCompare(right.title, "vi"));
  const visibleBookCount = groups.reduce((count, group) => count + group.books.length, 0);
  adminBookCount.textContent = `Hiển thị ${visibleBookCount}/${adminCatalogRows.length} tập hoặc phiên bản · ${groups.length} bộ truyện`;

  if (groups.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = adminSeriesRows.length === 0
      ? "Chưa có truyện trong danh mục."
      : "Không tìm thấy truyện phù hợp với bộ lọc.";
    adminBookList.appendChild(empty);
    return;
  }

  groups.forEach((group) => {
    const seriesBooks = getAdminSeriesBooks(group.id);
    const hasActiveBooks = seriesBooks.some((book) => book.is_active);
    const isExpanded = expandedAdminSeries.has(group.id);
    const series = document.createElement("div");
    series.className = "admin-series-group";
    const header = document.createElement("div");
    header.className = "admin-series-header";
    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "admin-series-toggle";
    toggleButton.setAttribute("aria-expanded", String(isExpanded));
    const marker = document.createElement("span");
    marker.className = "admin-series-marker";
    marker.setAttribute("aria-hidden", "true");
    const title = document.createElement("strong");
    title.textContent = group.title;
    toggleButton.append(marker, title);
    const volumeList = document.createElement("div");
    volumeList.className = "admin-series-volume-list";
    volumeList.id = `admin-series-content-${adminBookList.children.length}`;
    volumeList.hidden = !isExpanded;
    toggleButton.setAttribute("aria-controls", volumeList.id);
    toggleButton.addEventListener("click", () => {
      const shouldExpand = volumeList.hidden;
      volumeList.hidden = !shouldExpand;
      toggleButton.setAttribute("aria-expanded", String(shouldExpand));
      if (shouldExpand) expandedAdminSeries.add(group.id);
      else expandedAdminSeries.delete(group.id);
    });

    const groupActions = document.createElement("div");
    groupActions.className = "admin-series-actions";
    const addVolumeButton = document.createElement("button");
    addVolumeButton.type = "button";
    addVolumeButton.className = "admin-series-action admin-series-add-volume";
    addVolumeButton.textContent = "Thêm tập";
    addVolumeButton.addEventListener("click", () => startAddingSeriesVolume(group));
    const editSeriesButton = document.createElement("button");
    editSeriesButton.type = "button";
    editSeriesButton.className = "admin-series-action";
    editSeriesButton.textContent = "Sửa truyện";
    editSeriesButton.addEventListener("click", () => startEditingSeries(group));
    const deleteSeriesButton = document.createElement("button");
    deleteSeriesButton.type = "button";
    deleteSeriesButton.className = "admin-series-action admin-series-delete";
    deleteSeriesButton.textContent = "Xóa truyện";
    deleteSeriesButton.disabled = hasActiveBooks;
    deleteSeriesButton.title = hasActiveBooks
      ? "Ẩn hết các tập trước khi xóa truyện."
      : "Xóa vĩnh viễn truyện và các tập đã ẩn.";
    deleteSeriesButton.addEventListener("click", () => deleteAdminSeries(group));
    groupActions.append(addVolumeButton, editSeriesButton, deleteSeriesButton);
    header.append(toggleButton, groupActions);
    series.append(header);

    const orderedBooks = [...group.books].sort((left, right) => {
      const leftVolume = getVolumeNumber(left.title);
      const rightVolume = getVolumeNumber(right.title);
      if (leftVolume !== null && rightVolume !== null && leftVolume !== rightVolume) return leftVolume - rightVolume;
      if (leftVolume !== null && rightVolume === null) return -1;
      if (leftVolume === null && rightVolume !== null) return 1;
      return left.title.localeCompare(right.title, "vi");
    });
    orderedBooks.forEach((book) => {
      const row = document.createElement("article");
      row.className = "admin-book-row";
      const itemDetails = document.createElement("div");
      const itemTitle = document.createElement("strong");
      itemTitle.textContent = book.title;
      const meta = document.createElement("p");
      const visibilityLabel = book.is_active ? "Đang hiển thị" : "Đã ẩn";
      const stockLabel = book.in_stock ? "Còn hàng" : "Hết hàng";
      const categoryLabel = adminBookCategoryLabels.get(book.category) || book.category || "Chưa phân loại";
      meta.textContent = `${categoryLabel} · ${formatPrice(book.price)} · ${stockLabel} · ${visibilityLabel}`;
      itemDetails.append(itemTitle, meta);

      const actions = document.createElement("div");
      actions.className = "admin-book-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "cart-action";
      editButton.textContent = "Sửa tập";
      editButton.addEventListener("click", () => editBookInAdminForm(book));

      const visibilityButton = document.createElement("button");
      visibilityButton.type = "button";
      visibilityButton.className = "cart-action";
      visibilityButton.textContent = book.is_active ? "Ẩn tập" : "Khôi phục tập";
      visibilityButton.addEventListener("click", async () => {
        const nextActive = !book.is_active;
        const activeSeriesBooks = getAdminSeriesBooks(group.id).filter((seriesBook) => seriesBook.is_active);
        const willHideLastActiveBook = !nextActive && activeSeriesBooks.length === 1;
        const prompt = nextActive
          ? `Khôi phục “${book.title}” về cửa hàng?`
          : `Ẩn “${book.title}” khỏi cửa hàng? Lịch sử đơn hàng vẫn được giữ.`;
        if (!window.confirm(prompt)) return;
        const { error } = await supabaseClient
          .from("book_catalog")
          .update({ is_active: nextActive, updated_at: new Date().toISOString() })
          .eq("id", book.id);
        if (error) {
          setAdminMessage(`Không thể cập nhật sách: ${error.message}`, true);
          return;
        }
        try {
          await refreshAdminCatalog();
          if (willHideLastActiveBook && adminBookVisibilityFilter.value === "active") {
            adminBookVisibilityFilter.value = "hidden";
            applyAdminBookFilters();
          }
          setAdminMessage("");
          showAdminToast(nextActive ? "Đã khôi phục sách." : "Đã ẩn sách khỏi cửa hàng.");
        } catch (refreshError) {
          console.error("Đã cập nhật trạng thái nhưng không tải lại danh sách:", refreshError);
          setAdminMessage("Đã cập nhật sách nhưng không tải lại được danh sách. Hãy đóng rồi mở lại trang quản trị.", true);
        }
      });

      actions.append(editButton, visibilityButton);
      row.append(itemDetails, actions);
      volumeList.appendChild(row);
    });
    if (group.totalBookCount === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Truyện chưa có tập nào. Chọn “Thêm tập” để tạo tập đầu tiên.";
      volumeList.appendChild(empty);
    } else if (group.books.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-cart";
      empty.textContent = "Không có tập phù hợp với trạng thái hoặc bộ lọc hàng.";
      volumeList.appendChild(empty);
    }
    series.appendChild(volumeList);
    adminBookList.appendChild(series);
  });
}

async function refreshAdminCatalog() {
  const [catalogResult, seriesResult] = await Promise.all([
    supabaseClient
      .from("book_catalog")
      .select("id, series_id, title, author, publisher, category, price, edition, edition_details, image_url, description, in_stock, is_active, created_at")
      .order("title"),
    supabaseClient
      .from("book_series")
      .select("id, series_key, title, author, publisher, category, description")
      .order("title")
  ]);
  if (catalogResult.error) throw catalogResult.error;
  if (seriesResult.error) throw seriesResult.error;
  const data = catalogResult.data || [];
  renderAdminBookList(data, seriesResult.data || []);
  const activeRows = data.filter((book) => book.is_active);
  renderCatalogRows(activeRows);
}

async function openAdminPanel() {
  adminBannerBackdrop.hidden = true;
  adminBackdrop.hidden = false;
  adminCloseBtn.focus();
  if (!currentUser) {
    setAdminMessage("Bạn cần đăng nhập bằng tài khoản được cấp quyền admin.", true);
    return;
  }
  try {
    const { data: isAdmin, error: roleError } = await supabaseClient.rpc("is_admin");
    if (roleError) throw roleError;
    if (isAdmin !== true) {
      setAdminMessage("Tài khoản này chưa được cấp quyền quản lý sách.", true);
      return;
    }
    ensureSheetJsLoaded().catch(() => {});
    await refreshAdminCatalog();
    setAdminMessage("");
  } catch (error) {
    console.error("Không thể tải danh sách quản trị:", error);
    setAdminMessage(`Không thể tải dữ liệu quản trị: ${error.message}`, true);
  }
}

async function openAdminBannerPanel() {
  adminBackdrop.hidden = true;
  adminBannerBackdrop.hidden = false;
  adminBannerCloseBtn.focus();
  if (!currentUser) {
    setAdminBannerStatus("Bạn cần đăng nhập bằng tài khoản được cấp quyền admin.", true);
    return;
  }
  try {
    const { data: isAdmin, error: roleError } = await supabaseClient.rpc("is_admin");
    if (roleError) throw roleError;
    if (isAdmin !== true) {
      setAdminBannerStatus("Tài khoản này chưa được cấp quyền quản lý banner.", true);
      return;
    }
    await refreshAdminCatalog();
    await refreshAdminBanners();
    setAdminBannerStatus("");
  } catch (error) {
    console.error("Không thể tải dữ liệu quản trị banner:", error);
    setAdminBannerStatus(`Không thể tải dữ liệu banner: ${error.message}`, true);
  }
}

async function previewBookImport(file) {
  pendingBookImports = [];
  bookImportSubmitBtn.disabled = true;
  bookImportPreview.hidden = true;
  bookImportErrors.replaceChildren();
  setBookImportMessage("Đang kiểm tra file Excel...");
  if (!supabaseClient || !currentUser || currentUserIsAdmin !== true) {
    throw new Error("Bạn cần đăng nhập bằng tài khoản admin để nhập truyện.");
  }
  const XLSX = await ensureSheetJsLoaded();

  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) throw new Error("File Excel không có trang tính.");
  const sheetRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
    header: 1,
    defval: "",
    raw: true
  });
  const { rows, errors } = await parseBookImportRows(sheetRows);
  renderBookImportPreview(rows, errors);
  setBookImportMessage(
    errors.length > 0 ? "File có lỗi; chưa có truyện nào được thêm." : "Kiểm tra thành công. Hãy xem lại dữ liệu rồi xác nhận nhập.",
    errors.length > 0
  );
}

async function submitBookImport() {
  if (!supabaseClient || !currentUser || currentUserIsAdmin !== true) {
    setBookImportMessage("Bạn cần đăng nhập bằng tài khoản admin để nhập truyện.", true);
    return;
  }
  if (pendingBookImports.length === 0) return;

  const importedCount = pendingBookImports.length;
  bookImportSubmitBtn.disabled = true;
  setBookImportMessage("Đang thêm truyện vào cửa hàng...");
  try {
    const { error } = await supabaseClient.from("book_catalog").insert(pendingBookImports);
    if (error) throw error;
    pendingBookImports = [];
    bookImportInput.value = "";
    bookImportPreview.hidden = true;
    try {
      await refreshAdminCatalog();
    } catch (refreshError) {
      console.error("Đã nhập truyện nhưng không tải lại danh sách:", refreshError);
      setBookImportMessage(`Đã thêm ${importedCount} truyện nhưng không tải lại được danh sách: ${refreshError.message}`, true);
      return;
    }
    setBookImportMessage("");
    showAdminToast(`Đã thêm ${importedCount} truyện vào cửa hàng.`);
  } catch (error) {
    console.error("Không thể nhập truyện từ Excel:", error);
    setBookImportMessage(`Không thể nhập truyện: ${error.message}`, true);
  } finally {
    bookImportSubmitBtn.disabled = pendingBookImports.length === 0;
  }
}

async function handleAuthSession(session) {
  const nextUser = session?.user || null;
  if (currentUser?.id === nextUser?.id) return;

  if (!nextUser) {
    currentUser = null;
    currentUserIsAdmin = null;
    cart = new Map();
    try {
      localStorage.removeItem("bookstore-cart");
    } catch (error) {
      console.error("Không thể xóa giỏ hàng cục bộ:", error);
    }
    accountToggleBtn.textContent = "Đăng nhập";
    adminToggleBtn.hidden = true;
    adminBannerToggleBtn.hidden = true;
    adminBackdrop.hidden = true;
    adminBannerBackdrop.hidden = true;
    customerAccountSections.hidden = false;
    authForms.hidden = false;
    accountDetails.hidden = true;
    renderCart();
    return;
  }

  const guestCart = new Map(cart);
  currentUser = nextUser;
  currentUserIsAdmin = null;
  try {
    localStorage.removeItem("bookstore-cart");
  } catch (error) {
    console.error("Không thể xóa giỏ hàng cục bộ sau khi đăng nhập:", error);
  }
  accountToggleBtn.textContent = "Tài khoản";
  authForms.hidden = true;
  accountDetails.hidden = false;
  customerAccountSections.hidden = true;
  adminToggleBtn.hidden = true;
  adminBannerToggleBtn.hidden = true;
  setAccountMessage(`Đã đăng nhập: ${currentUser.email || ""}`);
  const [cartResult, adminResult] = await Promise.allSettled([
    restoreAccountCart(currentUser.id, guestCart),
    updateAdminVisibility()
  ]);
  const failures = [];
  if (cartResult.status === "rejected") {
    console.error("Không thể tải giỏ hàng từ Supabase:", cartResult.reason);
    failures.push(`giỏ hàng: ${cartResult.reason.message || "Lỗi không xác định"}`);
  }
  if (adminResult.status === "rejected") {
    console.error("Không thể kiểm tra quyền quản trị:", adminResult.reason);
    failures.push(`quyền tài khoản: ${adminResult.reason.message || "Lỗi không xác định"}`);
  } else {
    currentUserIsAdmin = adminResult.value;
    customerAccountSections.hidden = currentUserIsAdmin;
    if (!currentUserIsAdmin) {
      const customerResults = await Promise.allSettled([
        loadProfile(),
        loadOrderHistory()
      ]);
      const sections = ["hồ sơ", "lịch sử đơn hàng"];
      customerResults.forEach((result, index) => {
        if (result.status === "fulfilled") return;
        console.error(`Không thể tải ${sections[index]} từ Supabase:`, result.reason);
        failures.push(`${sections[index]}: ${result.reason.message || "Lỗi không xác định"}`);
      });
    }
  }
  if (failures.length > 0) {
    setAccountMessage(`Không tải được ${failures.join(" | ")}`, true);
  } else {
    setAccountMessage(`Đã đăng nhập: ${currentUser.email || ""}`);
  }
}

function openAccount() {
  accountBackdrop.hidden = false;
  accountCloseBtn.focus();
}

function closeAccount() {
  accountBackdrop.hidden = true;
  accountToggleBtn.focus();
}

function closeAdminPanel() {
  adminBackdrop.hidden = true;
  adminToggleBtn.focus();
}

function closeAdminBannerPanel() {
  adminBannerBackdrop.hidden = true;
  adminBannerToggleBtn.focus();
}

async function initializeSupabase() {
  if (!supabaseClient) {
    isInitialBannerLoadPending = false;
    renderFeaturedCarousel();
    setAccountMessage("Không tải được Supabase SDK hoặc cấu hình kết nối.");
    return;
  }
  try {
    await loadCatalogFromSupabase();
  } catch (error) {
    isInitialBannerLoadPending = false;
    renderFeaturedCarousel();
    console.error("Không thể tải danh mục sách từ Supabase:", error);
    catalogStatus.textContent = "Đang hiển thị danh mục dự phòng; dữ liệu Supabase chưa tải được.";
  }
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => {
      handleAuthSession(session).catch((error) => {
        console.error("Không thể cập nhật phiên đăng nhập:", error);
        setAccountMessage("Không thể tải dữ liệu tài khoản. Vui lòng thử đăng nhập lại.", true);
      });
    }, 0);
  });
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    await handleAuthSession(data.session);
  } catch (error) {
    console.error("Không thể khôi phục phiên Supabase:", error);
    setAccountMessage("Không thể kiểm tra phiên đăng nhập. Vui lòng tải lại trang.", true);
  }
}

function formatPrice(price) {
  return `${money.format(price)} VNĐ`;
}

function renderCart() {
  const entries = Array.from(cart, ([id, quantity]) => ({ book: booksById.get(id), quantity }))
    .filter((entry) => entry.book);
  const totalQuantity = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalPrice = entries.reduce((sum, entry) => sum + entry.book.price * entry.quantity, 0);

  cartCount.textContent = String(totalQuantity);
  cartToggleBtn.setAttribute("aria-label", `Giỏ hàng, ${totalQuantity} sản phẩm`);
  cartTotal.textContent = formatPrice(totalPrice);
  cartItems.replaceChildren();
  placeOrderBtn.disabled = entries.length === 0;

  if (entries.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Giỏ hàng đang trống. Hãy chọn một cuốn sách bạn yêu thích nhé!";
    cartItems.appendChild(emptyMessage);
  }

  entries.forEach(({ book, quantity }) => {
    const item = document.createElement("article");
    item.className = "cart-item";

    const details = document.createElement("div");
    details.className = "cart-item-details";
    const title = document.createElement("h3");
    title.textContent = book.title;
    const price = document.createElement("p");
    price.textContent = `${formatPrice(book.price)} / cuốn`;
    details.append(title, price);

    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    controls.setAttribute("aria-label", `Số lượng ${book.title}`);
    controls.append(
      createCartAction("−", "decrease", book.id, `Giảm số lượng ${book.title}`),
      Object.assign(document.createElement("span"), { textContent: String(quantity), className: "quantity-value" }),
      createCartAction("+", "increase", book.id, `Tăng số lượng ${book.title}`),
      createCartAction("Xóa", "remove", book.id, `Xóa ${book.title} khỏi giỏ`)
    );
    item.append(details, controls);
    cartItems.appendChild(item);
  });

  clearCartBtn.disabled = entries.length === 0;
}

function createCartAction(label, action, id, ariaLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `cart-action cart-action-${action}`;
  button.dataset.action = action;
  button.dataset.id = id;
  button.setAttribute("aria-label", ariaLabel);
  button.textContent = label;
  return button;
}

function openCart() {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartBackdrop.hidden = false;
  cartToggleBtn.setAttribute("aria-expanded", "true");
  cartCloseBtn.focus();
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartBackdrop.hidden = true;
  cartToggleBtn.setAttribute("aria-expanded", "false");
  cartToggleBtn.focus();
}

cartToggleBtn.addEventListener("click", openCart);
cartCloseBtn.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartPanel.classList.contains("open")) closeCart();
});

adminToggleBtn.addEventListener("click", openAdminPanel);
adminBannerToggleBtn.addEventListener("click", openAdminBannerPanel);
adminCloseBtn.addEventListener("click", closeAdminPanel);
adminBackdrop.addEventListener("click", (event) => {
  if (event.target === adminBackdrop) closeAdminPanel();
});
adminBannerCloseBtn.addEventListener("click", closeAdminBannerPanel);
adminBannerBackdrop.addEventListener("click", (event) => {
  if (event.target === adminBannerBackdrop) closeAdminBannerPanel();
});
adminAddBannerButton.addEventListener("click", startAddingAdminBanner);
adminBannerCancelButton.addEventListener("click", resetAdminBannerForm);
adminBannerArtworkType.addEventListener("change", updateAdminBannerArtworkControls);
adminBannerDestinationType.addEventListener("change", () => {
  populateAdminBannerDestinations();
  updateAdminBannerDestinationControls();
});
adminBannerImageInput.addEventListener("change", handleAdminBannerImageChange);
adminBannerArtworkImageInput.addEventListener("change", handleAdminBannerArtworkImageChange);
adminBannerForm.addEventListener("submit", submitAdminBanner);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!adminBackdrop.hidden) closeAdminPanel();
  else if (!adminBannerBackdrop.hidden) closeAdminBannerPanel();
});

adminBookSearch.addEventListener("input", debounce(applyAdminBookFilters, 120));
adminBookCategoryFilter.addEventListener("change", applyAdminBookFilters);
adminBookVisibilityFilter.addEventListener("change", applyAdminBookFilters);
adminBookStockFilter.addEventListener("change", applyAdminBookFilters);

downloadBookTemplateBtn.addEventListener("click", async () => {
  downloadBookTemplateBtn.disabled = true;
  try {
    await downloadBookImportTemplate();
    setBookImportMessage("Đã tải mẫu Excel.");
  } catch (error) {
    console.error("Không thể tạo mẫu Excel:", error);
    setBookImportMessage(`Không thể tải mẫu Excel: ${error.message}`, true);
  } finally {
    downloadBookTemplateBtn.disabled = false;
  }
});

bookImportInput.addEventListener("change", async () => {
  const file = bookImportInput.files[0];
  if (!file) return;
  pendingBookImports = [];
  bookImportSubmitBtn.disabled = true;
  bookImportPreview.hidden = true;
  bookImportInput.disabled = true;
  try {
    if (!/\.xlsx$/i.test(file.name)) throw new Error("Chỉ hỗ trợ file Excel .xlsx.");
    await previewBookImport(file);
  } catch (error) {
    console.error("Không thể kiểm tra file Excel:", error);
    setBookImportMessage(`Không thể kiểm tra file: ${error.message}`, true);
  } finally {
    bookImportInput.disabled = false;
  }
});

bookImportSubmitBtn.addEventListener("click", submitBookImport);
bookImageInput.addEventListener("change", handleBookImageChange);
cancelBookEditBtn.addEventListener("click", resetBookAdminForm);
bookAdminForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;
  const formData = new FormData(bookAdminForm);
  const formMode = adminBookFormMode;
  const seriesId = adminBookFormSeriesId;
  const existingId = String(formData.get("id") || "");
  const submitButton = bookAdminForm.querySelector('button[type="submit"]');
  let writeCompleted = false;
  const itemLabel = formMode === "new-story" || formMode === "edit-series"
    ? "thông tin truyện"
    : "tập";
  let postWriteWarning = "";
  submitButton.disabled = true;
  setAdminMessage(itemLabel === "thông tin truyện" ? "Đang lưu thông tin truyện..." : "Đang lưu tập...");
  try {
    let successMessage;
    if (formMode === "edit-series") {
      await saveAdminSeriesDetails(formData, seriesId);
      writeCompleted = true;
      resetBookAdminForm();
      await refreshAdminCatalog();
      successMessage = "Đã cập nhật thông tin truyện.";
    } else if (formMode === "new-story") {
      const series = {
        title: String(formData.get("title") || "").trim(),
        author: String(formData.get("author") || "").trim(),
        publisher: String(formData.get("publisher") || "").trim(),
        category: String(formData.get("category") || ""),
        description: String(formData.get("description") || "").trim()
      };
      if (!series.title || !series.author || !series.publisher) {
        throw new Error("Vui lòng nhập tên truyện, tác giả và nhà xuất bản.");
      }
      if (series.title.length > 240 || series.author.length > 160
        || series.publisher.length > 160 || series.description.length > 2000) {
        throw new Error("Thông tin truyện vượt quá độ dài cho phép.");
      }
      const { error } = await supabaseClient.from("book_series").insert(series);
      if (error) throw error;
      writeCompleted = true;
      resetBookAdminForm();
      await refreshAdminCatalog();
      successMessage = "Đã thêm truyện mới. Chọn “Thêm tập” trong danh sách để tạo tập đầu tiên.";
    } else {
      const price = Number(formData.get("price"));
      if (!Number.isSafeInteger(price) || price <= 0) {
        throw new Error("Giá sách phải là số nguyên dương.");
      }
      const book = {
        ...(existingId ? { id: existingId } : {}),
        series_id: seriesId,
        title: String(formData.get("title")).trim(),
        author: String(formData.get("author")).trim(),
        publisher: String(formData.get("publisher")).trim(),
        category: String(formData.get("category")),
        price,
        edition: String(formData.get("edition")),
        edition_details: String(formData.get("edition_details") || "").trim(),
        description: adminSeriesRows.find((series) => series.id === seriesId)?.description || "",
        image_url: currentBookImageUrl,
        in_stock: bookAdminForm.elements.namedItem("in_stock").checked,
        is_active: true,
        updated_at: new Date().toISOString()
      };
      if (!book.title || !book.author || !book.publisher) {
        throw new Error("Vui lòng nhập tên sách, tác giả và nhà xuất bản.");
      }
      if (!book.series_id) {
        throw new Error("Không xác định được truyện của tập này. Hãy tải lại danh sách.");
      }
      if (bookImageValidationError) {
        throw new Error(bookImageValidationError);
      }
      const previousImageUrl = existingId
        ? adminCatalogRows.find((row) => row.id === existingId)?.image_url || ""
        : "";
      let uploadedImage = null;
      if (selectedBookImage) {
        uploadedImage = await uploadBookImage(selectedBookImage);
        book.image_url = uploadedImage.url;
      }
      const { error } = await supabaseClient.from("book_catalog").upsert(book, { onConflict: "id" });
      if (error) {
        if (uploadedImage) {
          const { error: cleanupError } = await supabaseClient.storage
            .from("book-covers")
            .remove([uploadedImage.path]);
          if (cleanupError) {
            throw new Error(`${error.message} (Không thể dọn ảnh vừa tải lên: ${cleanupError.message})`);
          }
        }
        throw error;
      }
      writeCompleted = true;
      if (uploadedImage && previousImageUrl) {
        const previousImagePath = getBookCoverStoragePath(previousImageUrl);
        if (previousImagePath && previousImagePath !== uploadedImage.path) {
          const { error: cleanupError } = await supabaseClient.storage
            .from("book-covers")
            .remove([previousImagePath]);
          if (cleanupError) {
            console.error("Đã thay ảnh nhưng không thể xóa ảnh cũ:", cleanupError);
            postWriteWarning = `Không thể xóa ảnh cũ khỏi kho lưu trữ: ${cleanupError.message}`;
          }
        }
      }
      resetBookAdminForm();
      await refreshAdminCatalog();
      successMessage = existingId
        ? "Đã cập nhật tập."
        : "Đã thêm tập mới.";
    }
    setAdminMessage(postWriteWarning, Boolean(postWriteWarning));
    showAdminToast(successMessage);
  } catch (error) {
    console.error("Không thể lưu thay đổi quản trị:", error);
    setAdminMessage(
      writeCompleted
        ? `Đã lưu ${itemLabel} nhưng không tải lại được danh sách. Hãy đóng rồi mở lại trang quản trị.${postWriteWarning ? ` ${postWriteWarning}` : ""}`
        : `Không thể lưu ${itemLabel}: ${error.message}`,
      true
    );
  } finally {
    submitButton.disabled = false;
  }
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest(".cart-action");
  if (!button) return;

  const { action, id } = button.dataset;
  const quantity = cart.get(id);
  if (action === "remove" || (action === "decrease" && quantity <= 1)) {
    cart.delete(id);
  } else if (action === "decrease") {
    cart.set(id, quantity - 1);
  } else if (action === "increase") {
    cart.set(id, quantity + 1);
  }
  saveCart();
  renderCart();
});

clearCartBtn.addEventListener("click", () => {
  cart.clear();
  saveCart();
  renderCart();
});

accountToggleBtn.addEventListener("click", openAccount);
accountCloseBtn.addEventListener("click", closeAccount);
accountBackdrop.addEventListener("click", (event) => {
  if (event.target === accountBackdrop) closeAccount();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !accountBackdrop.hidden) closeAccount();
});

showSignUpBtn.addEventListener("click", () => {
  signInForm.hidden = true;
  signUpForm.hidden = false;
  setAccountMessage("");
  signUpForm.elements.namedItem("full_name").focus();
});
showSignInBtn.addEventListener("click", () => {
  signUpForm.hidden = true;
  signInForm.hidden = false;
  setAccountMessage("");
  signInForm.elements.namedItem("email").focus();
});

signInForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) return;
  const formData = new FormData(signInForm);
  setAccountMessage("Đang đăng nhập...");
  const { error } = await supabaseClient.auth.signInWithPassword({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (error) {
    setAccountMessage(`Đăng nhập thất bại: ${error.message}`, true);
    return;
  }
  setAccountMessage("Đăng nhập thành công.");
});

signUpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) return;
  const formData = new FormData(signUpForm);
  setAccountMessage("Đang tạo tài khoản...");
  const { data, error } = await supabaseClient.auth.signUp({
    email: formData.get("email"),
    password: formData.get("password"),
    options: { data: { full_name: formData.get("full_name").trim() } }
  });
  if (error) {
    setAccountMessage(`Đăng ký thất bại: ${error.message}`, true);
    return;
  }
  if (!data.session) {
    setAccountMessage("Đăng ký thành công. Hãy xác nhận email rồi đăng nhập.");
    signUpForm.reset();
  } else {
    setAccountMessage("Tạo tài khoản thành công.");
  }
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;
  const formData = new FormData(profileForm);
  const profile = {
    id: currentUser.id,
    email: currentUser.email || "",
    full_name: formData.get("full_name").trim(),
    phone: formData.get("phone").trim(),
    address: formData.get("address").trim(),
    updated_at: new Date().toISOString()
  };
  const { error } = await supabaseClient.from("profiles").upsert(profile, { onConflict: "id" });
  if (error) {
    console.error("Không thể lưu hồ sơ:", error);
    setAccountMessage(`Không thể lưu hồ sơ: ${error.message}`, true);
    return;
  }
  setAccountMessage("Đã lưu thông tin hồ sơ.");
});

signOutBtn.addEventListener("click", async () => {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    setAccountMessage(`Đăng xuất thất bại: ${error.message}`, true);
    return;
  }
  setAccountMessage("Đã đăng xuất.");
});

placeOrderBtn.addEventListener("click", async () => {
  if (!currentUser) {
    openAccount();
    setAccountMessage("Đăng nhập để tạo đơn và lưu lịch sử đơn hàng.");
    return;
  }
  if (currentUserIsAdmin === null) {
    setCartStatus("Đang xác minh quyền tài khoản. Vui lòng thử lại sau giây lát.", true);
    return;
  }
  if (currentUserIsAdmin) {
    setCartStatus("Tài khoản quản trị không dùng chức năng đặt hàng. Vui lòng đăng nhập bằng tài khoản khách hàng.", true);
    return;
  }
  if (cart.size === 0) return;

  const formData = new FormData(profileForm);
  const profile = {
    id: currentUser.id,
    email: currentUser.email || "",
    full_name: formData.get("full_name").trim(),
    phone: formData.get("phone").trim(),
    address: formData.get("address").trim(),
    updated_at: new Date().toISOString()
  };
  if (!profile.full_name || !profile.phone || !profile.address) {
    openAccount();
    setAccountMessage("Hãy điền và lưu đầy đủ thông tin nhận hàng trước khi tạo đơn.", true);
    return;
  }

  placeOrderBtn.disabled = true;
  setCartStatus("Đang tạo đơn hàng...");
  try {
    const { error: profileError } = await supabaseClient
      .from("profiles")
      .upsert(profile, { onConflict: "id" });
    if (profileError) throw profileError;

    const { data: orderId, error: orderError } = await supabaseClient.rpc("place_order", {
      p_full_name: profile.full_name,
      p_phone: profile.phone,
      p_address: profile.address,
      p_items: Array.from(cart, ([book_id, quantity]) => ({ book_id, quantity }))
    });
    if (orderError) throw orderError;

    cart.clear();
    saveCart();
    renderCart();
    setCartStatus(`Đã tạo đơn ${String(orderId).slice(0, 8)}. Cửa hàng sẽ liên hệ xác nhận.`);
    try {
      await loadOrderHistory();
    } catch (historyError) {
      console.error("Đơn đã tạo nhưng không thể tải lại lịch sử:", historyError);
      setCartStatus("Đơn đã tạo nhưng không tải được lịch sử. Hãy mở lại tài khoản để thử lại.", true);
    }
  } catch (error) {
    console.error("Không thể tạo đơn hàng:", error);
    setCartStatus(`Không thể tạo đơn hàng: ${error.message}`, true);
  } finally {
    placeOrderBtn.disabled = cart.size === 0;
  }
});

renderCart();
initializeSupabase();

// Chuyển đổi định dạng Markdown cơ bản của Gemini sang HTML an toàn (chống XSS)
function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMarkdown(text) {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(https?:\/\/bookstore-rag-web\.vercel\.app\/#book=([a-zA-Z0-9_-]+)\)/gi, '<a href="#book=$2">$1</a>')
    .replace(/\[([^\]]+)\]\(#book=([a-zA-Z0-9_-]+)\)/g, '<a href="#book=$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\n/g, "<br>");
}

function appendMessage(sender, htmlContent) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${sender}`;
  msgDiv.innerHTML = htmlContent;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return msgDiv;
}

const quickPromptButtons = Array.from(document.querySelectorAll(".quick-prompts button"));
let isChatSending = false;

function setChatSendingState(sending) {
  isChatSending = sending;
  sendBtn.disabled = sending;
  userInput.disabled = sending;
  quickPromptButtons.forEach((btn) => {
    btn.disabled = sending;
  });
}

async function sendMessage(customText = null) {
  if (isChatSending) return;
  const text = (customText || userInput.value).trim();
  if (!text) return;

  appendMessage("user", escapeHtml(text));
  if (!customText) userInput.value = "";

  setChatSendingState(true);
  const loadingMsg = appendMessage("bot", "<em>Thủ thư AI đang tra cứu kho sách...</em>");

  const controller = new AbortController();
  const slowNoticeTimer = window.setTimeout(() => {
    loadingMsg.innerHTML = "<em>Máy chủ Cloud đang khởi động lại, vui lòng chờ thêm vài giây...</em>";
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }, 8000);
  const timeoutTimer = window.setTimeout(() => controller.abort(), 65000);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
      signal: controller.signal
    });

    if (!response.ok) {
      let detail = `Backend trả về lỗi HTTP ${response.status}.`;
      try {
        const errData = await response.json();
        if (errData?.detail) detail = errData.detail;
      } catch {}
      throw new Error(detail);
    }

    const data = await response.json();
    loadingMsg.innerHTML = formatMarkdown(data.reply || "Xin lỗi, mình chưa nhận được nội dung phản hồi.");
  } catch (error) {
    console.error("Không thể gửi câu hỏi tới Backend:", error);
    if (error.name === "AbortError") {
      loadingMsg.textContent = "⚠️ Hết thời gian chờ phản hồi từ máy chủ Cloud. Bạn vui lòng bấm gửi lại nhé!";
    } else {
      loadingMsg.textContent = error instanceof TypeError
        ? "⚠️ Không thể kết nối tới Backend. Vui lòng kiểm tra dịch vụ máy chủ và kết nối mạng."
        : `⚠️ Backend chưa xử lý được yêu cầu: ${error.message}`;
    }
  } finally {
    window.clearTimeout(slowNoticeTimer);
    window.clearTimeout(timeoutTimer);
    setChatSendingState(false);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    userInput.focus();
  }
}

function sendQuickPrompt(promptText) {
  sendMessage(promptText);
}

quickPromptButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    sendQuickPrompt(btn.dataset.prompt || btn.textContent.trim());
  });
});

sendBtn.addEventListener("click", () => sendMessage());
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});
