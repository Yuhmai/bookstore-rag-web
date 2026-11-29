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
const homeBookGrid = document.getElementById("home-book-grid");
const bookGrid = document.querySelector("#category-page .book-grid");
const featuredCarousel = document.getElementById("featured-carousel");
const featuredTrack = document.getElementById("featured-track");
const featuredPagination = document.getElementById("featured-pagination");
const featuredPreviousButton = document.getElementById("featured-previous");
const featuredNextButton = document.getElementById("featured-next");
let bookCards = Array.from(bookGrid.querySelectorAll(".book-card"));
const resultsCount = document.getElementById("results-count");
const noResults = document.getElementById("no-results");
const catalogStatus = document.getElementById("catalog-status");
const categoryLinks = Array.from(document.querySelectorAll(".category-sidebar a[data-category]"));
const navHomeLink = document.getElementById("nav-home-link");
const navCatalogLink = document.getElementById("nav-catalog-link");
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
const profileForm = document.getElementById("profile-form");
const orderHistoryList = document.getElementById("order-history-list");
const signOutBtn = document.getElementById("sign-out-btn");
const adminToggleBtn = document.getElementById("admin-toggle-btn");
const adminBackdrop = document.getElementById("admin-backdrop");
const adminCloseBtn = document.getElementById("admin-close-btn");
const adminStatus = document.getElementById("admin-status");
const bookAdminForm = document.getElementById("book-admin-form");
const adminBookList = document.getElementById("admin-book-list");
const cancelBookEditBtn = document.getElementById("cancel-book-edit-btn");

let books = bookCards.map((card, index) => ({
  id: card.dataset.id,
  title: card.querySelector("h3").textContent.trim(),
  author: card.querySelector(".author").textContent.trim().replace(/^Tác giả:\s*/, ""),
  publisher: card.querySelector(".badge")?.textContent.trim() || "",
  category: card.dataset.category,
  edition: card.dataset.edition.split(/\s+/),
  editionValue: card.dataset.edition,
  editionDetails: card.dataset.editionDetails || "",
  description: "",
  price: Number(card.dataset.price),
  inStock: card.dataset.stock === "true",
  isActive: true,
  index
}));
let booksById = new Map(books.map((book) => [book.id, book]));
const money = new Intl.NumberFormat("vi-VN");
let cart = loadCart();
let currentUser = null;
let cartSyncQueue = Promise.resolve();
const supabaseConfig = window.SUPABASE_CONFIG;
const supabaseClient = window.supabase && supabaseConfig
  ? window.supabase.createClient(supabaseConfig.url, supabaseConfig.publishableKey)
  : null;
let catalogRows = [];
let catalogGroups = [];
let currentFeaturedSlide = 0;
let featuredCarouselTimer = null;
let lastBookCardTrigger = null;
const bookDetailsBackdrop = document.getElementById("book-details-backdrop");
const bookDetailsCloseBtn = document.getElementById("book-details-close-btn");
const bookDetailsTitle = document.getElementById("book-details-title");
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
    .replace(/\s*(?:[-–—]\s*)?tập\s+\d+\s*$/i, "")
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
  if (/\bboxset\b/i.test(book.title) || book.edition.includes("boxset")) return "Boxset";
  return book.title;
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

function groupBooksBySeries(bookList) {
  const groups = new Map();
  bookList.forEach((book) => {
    const title = getSeriesTitle(book.title) || book.title;
    const key = normalizeText(title);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        title,
        author: book.author,
        publisher: book.publisher,
        category: book.category,
        index: book.index,
        books: []
      });
    }
    const group = groups.get(key);
    group.books.push(book);
    if (!group.publisher && book.publisher) group.publisher = book.publisher;
    if (!group.author && book.author) group.author = book.author;
  });
  return Array.from(groups.values());
}

function buildBookCard(group) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.dataset.groupId = group.key;

  const publisher = document.createElement("span");
  publisher.className = "badge";
  publisher.textContent = getPublisherDisplayName(group.publisher) || "Nhà xuất bản chưa cập nhật";

  const title = document.createElement("h3");
  title.textContent = group.title;
  const author = document.createElement("p");
  author.className = "author";
  author.textContent = `Tác giả: ${group.author || "Đang cập nhật"}`;
  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "book-open-btn";
  openButton.textContent = "Xem chi tiết";
  openButton.setAttribute("aria-label", `Xem chi tiết ${group.title}`);
  card.append(title, author, publisher, openButton);
  return card;
}

function showFeaturedSlide(index) {
  if (catalogGroups.length === 0) return;

  currentFeaturedSlide = (index + catalogGroups.length) % catalogGroups.length;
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
    catalogGroups.length < 2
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

function renderFeaturedCarousel() {
  featuredTrack.replaceChildren();
  featuredPagination.replaceChildren();
  featuredCarousel.hidden = catalogGroups.length === 0;
  if (catalogGroups.length === 0) {
    stopFeaturedCarousel();
    return;
  }

  catalogGroups.forEach((group, index) => {
    const slide = document.createElement("article");
    slide.className = `featured-slide featured-slide--${(index % 4) + 1}`;
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute("aria-label", `${index + 1} trên ${catalogGroups.length}: ${group.title}`);

    const copy = document.createElement("div");
    copy.className = "featured-copy";
    const title = document.createElement("h3");
    title.textContent = group.title;
    const author = document.createElement("p");
    author.className = "featured-author";
    author.textContent = `Tác giả: ${group.author || "Đang cập nhật"}`;
    const publisher = document.createElement("p");
    publisher.className = "featured-publisher";
    publisher.textContent = getPublisherDisplayName(group.publisher) || "Nhà xuất bản chưa cập nhật";
    const viewButton = document.createElement("button");
    viewButton.className = "featured-cta";
    viewButton.type = "button";
    viewButton.textContent = "Xem chi tiết";
    viewButton.setAttribute("aria-label", `Xem chi tiết ${group.title}`);
    viewButton.addEventListener("click", () => openBookDetails(group, viewButton));
    copy.append(title, author, publisher, viewButton);

    const artwork = document.createElement("div");
    artwork.className = "featured-artwork";
    artwork.setAttribute("aria-hidden", "true");
    const artworkLabel = document.createElement("span");
    artworkLabel.textContent = "YUHMAI BOOKSTORE";
    const artworkTitle = document.createElement("strong");
    artworkTitle.textContent = group.title;
    artwork.append(artworkLabel, artworkTitle);
    slide.append(copy, artwork);
    featuredTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "featured-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Hiển thị sách ${index + 1}: ${group.title}`);
    dot.addEventListener("click", () => {
      showFeaturedSlide(index);
      startFeaturedCarousel();
    });
    featuredPagination.appendChild(dot);
  });

  featuredPreviousButton.hidden = catalogGroups.length < 2;
  featuredNextButton.hidden = catalogGroups.length < 2;
  currentFeaturedSlide = Math.min(currentFeaturedSlide, catalogGroups.length - 1);
  showFeaturedSlide(currentFeaturedSlide);
  startFeaturedCarousel();
}

function renderBookCards() {
  catalogGroups = groupBooksBySeries(books);
  renderFeaturedCarousel();
  bookCards = catalogGroups.map(buildBookCard);
  bookGrid.replaceChildren(...bookCards);
  homeBookGrid.replaceChildren(...catalogGroups.map(buildBookCard));
  filterAndSortBooks();
}

function renderCatalogRows(rows) {
  catalogRows = rows;
  books = rows.map((row, index) => ({
    id: row.id,
    title: row.title,
    author: row.author || "",
    publisher: getPublisherDisplayName(row.publisher || ""),
    category: row.category || "manga",
    edition: (row.edition || "regular").split(/\s+/),
    editionValue: row.edition || "regular",
    editionDetails: row.edition_details || "",
    description: row.description || "",
    price: Number(row.price),
    inStock: row.in_stock === true,
    isActive: row.is_active !== false,
    index
  }));
  booksById = new Map(books.map((book) => [book.id, book]));
  renderBookCards();

  cart = new Map(Array.from(cart).filter(([id]) => {
    const book = booksById.get(id);
    return book && book.inStock && book.isActive;
  }));
  renderCart();
  if (!currentUser) saveCart();
}

async function loadCatalogFromSupabase() {
  const { data, error } = await supabaseClient
    .from("book_catalog")
    .select("id, title, author, publisher, category, price, edition, edition_details, description, in_stock, is_active")
    .eq("is_active", true)
    .order("title");
  if (error) throw error;
  renderCatalogRows(data);
  catalogStatus.textContent = "";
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
  const searchDocuments = books.map((book) => {
    const titleRawWords = normalizeText(book.title, false).split(/\s+/);
    const titleFoldedWords = normalizeText(book.title).split(/\s+/);
    return {
      book,
      titleRawWords,
      titleFoldedWords,
      titleRawCompact: titleRawWords.join(""),
      titleFoldedCompact: titleFoldedWords.join("")
    };
  });

  function findMatches(ignoreAccents, allowShortPrefix = false) {
    const tokens = queryTokens.map((token) => ignoreAccents ? token.folded : token.raw);
    const documents = searchDocuments.map((document) => ({
      ...document,
      words: ignoreAccents ? document.titleFoldedWords : document.titleRawWords,
      compact: ignoreAccents ? document.titleFoldedCompact : document.titleRawCompact
    }));
    const exactTokens = new Set(tokens.filter((token) =>
      documents.some(({ words, compact }) =>
        words.some((word) => word === token || (token.length >= 4 && word.includes(token)))
        || (tokens.length === 1 && token.length >= 6 && compact.includes(token))
      )
    ));

    return documents.filter(({ book, words, compact }) => {
      const matchesCategory = category === "all"
        || (category === "manga-lightnovel" && ["manga", "lightnovel"].includes(book.category))
        || book.category === category;
      const selectedEdition = editionFilter.value;
      const matchesEdition = selectedEdition === "all" || book.edition.includes(selectedEdition);
      const selectedStock = stockFilter.value;
      const matchesStock = selectedStock === "all"
        || (selectedStock === "in-stock" && book.inStock)
        || (selectedStock === "out-of-stock" && !book.inStock);
      const authorWords = normalizeText(book.author).split(/\s+/);
      const matchesAuthor = authorTokens.every((token) =>
        authorWords.some((word) => word.includes(token))
      );
      const matchesQuery = tokens.every((token) =>
        words.some((word) =>
          word === token
          || (token.length >= 4 && word.includes(token))
          || (allowShortPrefix && token.length >= 1 && word.startsWith(token))
          || (!exactTokens.has(token) && isCloseMatch(token, word))
        )
        || (tokens.length === 1 && token.length >= 6 && compact.includes(token))
      );
      return matchesQuery && matchesCategory && matchesEdition && matchesStock && matchesAuthor;
    }).map(({ book }) => book);
  }

  let matchingBooks = findMatches(false);
  if (matchingBooks.length === 0) {
    matchingBooks = findMatches(true, true);
  }
  const matchingBookIds = new Set(matchingBooks.map((book) => book.id));
  const matchingGroups = catalogGroups.filter((group) =>
    group.books.some((book) => matchingBookIds.has(book.id))
  );
  const minimumPrice = (group) => Math.min(...group.books.map((book) => book.price));
  const maximumPrice = (group) => Math.max(...group.books.map((book) => book.price));

  matchingGroups.sort((a, b) => {
    if (sortSelect.value === "price-asc") return minimumPrice(a) - minimumPrice(b);
    if (sortSelect.value === "price-desc") return maximumPrice(b) - maximumPrice(a);
    if (sortSelect.value === "title-asc") return a.title.localeCompare(b.title, "vi");
    return a.index - b.index;
  });

  const matchingGroupKeys = new Set(matchingGroups.map((group) => group.key));
  const orderedGroups = [
    ...matchingGroups,
    ...catalogGroups.filter((group) => !matchingGroupKeys.has(group.key))
  ];
  orderedGroups.forEach((group) => {
    const card = bookCards[catalogGroups.indexOf(group)];
    bookGrid.appendChild(card);
    card.hidden = !matchingGroupKeys.has(group.key);
  });

  resultsCount.textContent = `Hiển thị ${matchingGroups.length}/${catalogGroups.length} truyện`;
  noResults.hidden = matchingGroups.length > 0;
  categoryLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.category === category);
  });
}

function updatePageView() {
  const isCategoryPage = window.location.hash === "#category-page";
  homePage.hidden = isCategoryPage;
  categoryPage.hidden = !isCategoryPage;
  navHomeLink.classList.toggle("active", !isCategoryPage);
  navCatalogLink.classList.toggle("active", isCategoryPage);
  window.scrollTo(0, 0);
  if (isCategoryPage) stopFeaturedCarousel();
  else startFeaturedCarousel();
}

function updateBookDetails() {
  const selectedBook = booksById.get(bookVariantSelect.value);
  if (!selectedBook) {
    bookDetailsAddBtn.disabled = true;
    return;
  }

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

function openBookDetails(group, trigger = null) {
  stopFeaturedCarousel();
  const card = bookCards[catalogGroups.indexOf(group)];
  lastBookCardTrigger = trigger || card?.querySelector(".book-open-btn") || null;
  bookDetailsTitle.textContent = group.title;
  bookDetailsAuthor.textContent = `Tác giả: ${group.author || "Đang cập nhật"}`;
  bookVariantSelect.replaceChildren();

  const variants = [...group.books].sort((a, b) => {
    const volumeA = getVolumeNumber(a.title);
    const volumeB = getVolumeNumber(b.title);
    if (volumeA !== null && volumeB !== null && volumeA !== volumeB) return volumeA - volumeB;
    if (volumeA !== null && volumeB === null) return -1;
    if (volumeA === null && volumeB !== null) return 1;
    return getEditionLabel(a).localeCompare(getEditionLabel(b), "vi");
  });
  variants.forEach((book) => {
    const option = document.createElement("option");
    const stockLabel = book.inStock ? "" : " — Hết hàng";
    option.value = book.id;
    option.textContent = `${getVolumeLabel(book)} — ${getEditionLabel(book)}${stockLabel}`;
    bookVariantSelect.appendChild(option);
  });

  const firstInStock = variants.find((book) => book.inStock);
  bookVariantSelect.value = (firstInStock || variants[0])?.id || "";
  updateBookDetails();
  bookDetailsBackdrop.hidden = false;
  bookDetailsCloseBtn.focus();
}

function closeBookDetails() {
  bookDetailsBackdrop.hidden = true;
  if (lastBookCardTrigger?.classList.contains("featured-cta")) {
    featuredCarousel.focus({ preventScroll: true });
  } else {
    lastBookCardTrigger?.focus();
  }
  lastBookCardTrigger = null;
  startFeaturedCarousel();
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
  return true;
}

function handleBookGridClick(event) {
  const card = event.target.closest(".book-card");
  if (!card) return;
  const group = catalogGroups.find((item) => item.key === card.dataset.groupId);
  if (group) openBookDetails(group, card.querySelector(".book-open-btn"));
}

bookGrid.addEventListener("click", handleBookGridClick);
homeBookGrid.addEventListener("click", handleBookGridClick);

bookDetailsCloseBtn.addEventListener("click", closeBookDetails);
bookDetailsBackdrop.addEventListener("click", (event) => {
  if (event.target === bookDetailsBackdrop) closeBookDetails();
});
bookVariantSelect.addEventListener("change", updateBookDetails);
bookDetailsAddBtn.addEventListener("click", () => {
  addBookToCart(booksById.get(bookVariantSelect.value));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !bookDetailsBackdrop.hidden) closeBookDetails();
});

searchInput.addEventListener("input", filterAndSortBooks);
authorSearchInput.addEventListener("input", filterAndSortBooks);
editionFilter.addEventListener("change", filterAndSortBooks);
stockFilter.addEventListener("change", filterAndSortBooks);
sortSelect.addEventListener("change", filterAndSortBooks);
categoryLinks.forEach((link) => {
  link.addEventListener("click", () => {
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
window.addEventListener("hashchange", updatePageView);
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
  if (!supabaseClient || !currentUser) return;
  const { data, error } = await supabaseClient.rpc("is_admin");
  if (error) {
    console.error("Không thể kiểm tra quyền quản trị:", error);
    return;
  }
  adminToggleBtn.hidden = data !== true;
}

function setAdminMessage(message, isError = false) {
  adminStatus.textContent = message;
  adminStatus.classList.toggle("error", isError);
}

function resetBookAdminForm() {
  bookAdminForm.reset();
  bookAdminForm.elements.namedItem("id").value = "";
  bookAdminForm.elements.namedItem("in_stock").checked = true;
  cancelBookEditBtn.hidden = true;
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Thêm sách";
}

function editBookInAdminForm(book) {
  bookAdminForm.elements.namedItem("id").value = book.id;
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
  bookAdminForm.querySelector('button[type="submit"]').textContent = "Lưu thay đổi";
  bookAdminForm.elements.namedItem("title").focus();
}

function renderAdminBookList(rows) {
  adminBookList.replaceChildren();
  if (rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Chưa có sách trong danh mục.";
    adminBookList.appendChild(empty);
    return;
  }

  rows.forEach((book) => {
    const row = document.createElement("article");
    row.className = "admin-book-row";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = book.title;
    const meta = document.createElement("p");
    meta.textContent = `${formatPrice(book.price)} · ${book.is_active ? (book.in_stock ? "Còn hàng" : "Hết hàng") : "Đã ẩn"}`;
    details.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "admin-book-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "cart-action";
    editButton.textContent = "Sửa";
    editButton.addEventListener("click", () => editBookInAdminForm(book));

    const visibilityButton = document.createElement("button");
    visibilityButton.type = "button";
    visibilityButton.className = "cart-action";
    visibilityButton.textContent = book.is_active ? "Xóa" : "Khôi phục";
    visibilityButton.addEventListener("click", async () => {
      const nextActive = !book.is_active;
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
        setAdminMessage(nextActive ? "Đã khôi phục sách." : "Đã ẩn sách khỏi cửa hàng.");
      } catch (refreshError) {
        console.error("Đã cập nhật trạng thái nhưng không tải lại danh sách:", refreshError);
        setAdminMessage("Đã cập nhật sách nhưng không tải lại được danh sách. Hãy đóng rồi mở lại trang quản trị.", true);
      }
    });

    actions.append(editButton, visibilityButton);
    row.append(details, actions);
    adminBookList.appendChild(row);
  });
}

async function refreshAdminCatalog() {
  const { data, error } = await supabaseClient
    .from("book_catalog")
    .select("id, title, author, publisher, category, price, edition, edition_details, description, in_stock, is_active")
    .order("title");
  if (error) throw error;
  renderAdminBookList(data);
  const activeRows = data.filter((book) => book.is_active);
  renderCatalogRows(activeRows);
}

async function openAdminPanel() {
  adminBackdrop.hidden = false;
  adminCloseBtn.focus();
  if (!currentUser) {
    setAdminMessage("Bạn cần đăng nhập bằng tài khoản được cấp quyền admin.", true);
    return;
  }
  const { data: isAdmin, error: roleError } = await supabaseClient.rpc("is_admin");
  if (roleError || isAdmin !== true) {
    console.error("Tài khoản không có quyền quản trị:", roleError);
    setAdminMessage("Tài khoản này chưa được cấp quyền quản lý sách.", true);
    return;
  }
  try {
    await refreshAdminCatalog();
    setAdminMessage("");
  } catch (error) {
    console.error("Không thể tải danh sách quản trị:", error);
    setAdminMessage(`Không thể tải danh sách sách: ${error.message}`, true);
  }
}

async function handleAuthSession(session) {
  const nextUser = session?.user || null;
  if (currentUser?.id === nextUser?.id) return;

  if (!nextUser) {
    currentUser = null;
    cart = new Map();
    try {
      localStorage.removeItem("bookstore-cart");
    } catch (error) {
      console.error("Không thể xóa giỏ hàng cục bộ:", error);
    }
    accountToggleBtn.textContent = "Đăng nhập";
    adminToggleBtn.hidden = true;
    authForms.hidden = false;
    accountDetails.hidden = true;
    renderCart();
    return;
  }

  const guestCart = new Map(cart);
  currentUser = nextUser;
  try {
    localStorage.removeItem("bookstore-cart");
  } catch (error) {
    console.error("Không thể xóa giỏ hàng cục bộ sau khi đăng nhập:", error);
  }
  accountToggleBtn.textContent = "Tài khoản";
  authForms.hidden = true;
  accountDetails.hidden = false;
  setAccountMessage(`Đã đăng nhập: ${currentUser.email || ""}`);
  const results = await Promise.allSettled([
    loadProfile(),
    restoreAccountCart(currentUser.id, guestCart),
    loadOrderHistory()
  ]);
  const sections = ["hồ sơ", "giỏ hàng", "lịch sử đơn hàng"];
  const failures = results.flatMap((result, index) => {
    if (result.status === "fulfilled") return [];
    console.error(`Không thể tải ${sections[index]} từ Supabase:`, result.reason);
    return [`${sections[index]}: ${result.reason.message || "Lỗi không xác định"}`];
  });
  if (failures.length > 0) {
    setAccountMessage(`Không tải được ${failures.join(" | ")}`, true);
  } else {
    setAccountMessage(`Đã đăng nhập: ${currentUser.email || ""}`);
  }
  await updateAdminVisibility();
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

async function initializeSupabase() {
  if (!supabaseClient) {
    setAccountMessage("Không tải được Supabase SDK hoặc cấu hình kết nối.");
    return;
  }
  try {
    await loadCatalogFromSupabase();
  } catch (error) {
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
adminCloseBtn.addEventListener("click", closeAdminPanel);
adminBackdrop.addEventListener("click", (event) => {
  if (event.target === adminBackdrop) closeAdminPanel();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !adminBackdrop.hidden) closeAdminPanel();
});

cancelBookEditBtn.addEventListener("click", resetBookAdminForm);
bookAdminForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !currentUser) return;
  const formData = new FormData(bookAdminForm);
  const price = Number(formData.get("price"));
  if (!Number.isSafeInteger(price) || price <= 0) {
    setAdminMessage("Giá sách phải là số nguyên dương.", true);
    return;
  }

  const existingId = String(formData.get("id") || "");
  const id = existingId || (window.crypto.randomUUID
    ? `book_${window.crypto.randomUUID()}`
    : `book_${Date.now()}_${Math.random().toString(36).slice(2)}`);
  const book = {
    id,
    title: String(formData.get("title")).trim(),
    author: String(formData.get("author")).trim(),
    publisher: String(formData.get("publisher")).trim(),
    category: String(formData.get("category")),
    price,
    edition: String(formData.get("edition")),
    edition_details: String(formData.get("edition_details") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    in_stock: bookAdminForm.elements.namedItem("in_stock").checked,
    is_active: true,
    updated_at: new Date().toISOString()
  };
  if (!book.title || !book.author || !book.publisher) {
    setAdminMessage("Vui lòng nhập tên sách, tác giả và nhà xuất bản.", true);
    return;
  }

  const submitButton = bookAdminForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setAdminMessage("Đang lưu sách...");
  try {
    const { error } = await supabaseClient.from("book_catalog").upsert(book, { onConflict: "id" });
    if (error) throw error;
    resetBookAdminForm();
    await refreshAdminCatalog();
    setAdminMessage(existingId ? "Đã cập nhật sách." : "Đã thêm sách mới.");
  } catch (error) {
    console.error("Không thể lưu sản phẩm:", error);
    setAdminMessage(`Không thể lưu sách: ${error.message}`, true);
  } finally {
    submitButton.disabled = false;
  }
});

bookGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-to-cart");
  if (!button || button.disabled) return;

  const id = button.closest(".book-card").dataset.id;
  if ((cart.get(id) || 0) >= 99) {
    window.alert("Mỗi sản phẩm có thể thêm tối đa 99 cuốn.");
    return;
  }
  cart.set(id, (cart.get(id) || 0) + 1);
  saveCart();
  renderCart();
  const originalLabel = button.textContent;
  button.textContent = "Đã thêm ✓";
  window.setTimeout(() => {
    button.textContent = originalLabel;
  }, 1200);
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

// Chuyển đổi định dạng Markdown cơ bản của Gemini sang HTML đẹp mắt
function formatMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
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

async function sendMessage(customText = null) {
  const text = (customText || userInput.value).trim();
  if (!text) return;

  appendMessage("user", text);
  if (!customText) userInput.value = "";

  const loadingMsg = appendMessage("bot", "<em>Thủ thư AI đang tra cứu kho sách...</em>");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });

    if (!response.ok) {
      throw new Error(`Lỗi kết nối máy chủ (${response.status})`);
    }

    const data = await response.json();
    loadingMsg.innerHTML = formatMarkdown(data.reply);
  } catch (error) {
    loadingMsg.innerHTML = `⚠️ Không thể kết nối tới Backend. Hãy kiểm tra xem <code>uvicorn</code> đã chạy chưa nhé!`;
  }
}

function sendQuickPrompt(promptText) {
  sendMessage(promptText);
}

sendBtn.addEventListener("click", () => sendMessage());
userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});
