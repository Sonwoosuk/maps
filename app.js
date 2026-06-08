/* ===========================
   VINTAGEHOUSE — app.js
   Vanilla JS / Naver Maps API
=========================== */

// ── 가상 지점 데이터 (대전 주요 상권 5곳)
const STORES = [
    {
      id: 1,
      name: "Vintagehouse Dunsan",
      area: "DUNSAN",
      address: "대전 서구 둔산동 1036-2",
      addressFull: "대전광역시 서구 둔산로 113, 1층",
      hours: "MON–SAT  11:00 – 20:00 / SUN  12:00 – 19:00",
      tel: "042-123-4567",
      tags: ["Men's", "Women's", "Vintage Archive"],
      lat: 36.3504,
      lng: 127.3845,
    },
    {
      id: 2,
      name: "Vintagehouse Eunhaeng",
      area: "EUNHAENG-DONG",
      address: "대전 중구 은행동 166-2",
      addressFull: "대전광역시 중구 중앙로 78, B1",
      hours: "MON–SAT  12:00 – 21:00 / SUN  12:00 – 20:00",
      tel: "042-234-5678",
      tags: ["Women's", "Accessories", "Deadstock"],
      lat: 36.3274,
      lng: 127.4269,
    },
    {
      id: 3,
      name: "Vintagehouse Yuseong",
      area: "YUSEONG",
      address: "대전 유성구 봉명동 557",
      addressFull: "대전광역시 유성구 계룡로 105, 2층",
      hours: "TUE–SUN  12:00 – 20:00 / MON  휴무",
      tel: "042-345-6789",
      tags: ["Unisex", "Workwear", "1980–2000s"],
      lat: 36.3556,
      lng: 127.3367,
    },
    {
      id: 4,
      name: "Vintagehouse Tanbang",
      area: "TANBANG-DONG",
      address: "대전 서구 탄방동 713",
      addressFull: "대전광역시 서구 탄방로 44, 1층",
      hours: "MON–SAT  11:00 – 20:30 / SUN  13:00 – 19:00",
      tel: "042-456-7890",
      tags: ["Men's", "Military", "Vintage Denim"],
      lat: 36.3394,
      lng: 127.3782,
    },
    {
      id: 5,
      name: "Vintagehouse Bongmyeong",
      area: "BONGMYEONG-DONG",
      address: "대전 유성구 봉명동 447-1",
      addressFull: "대전광역시 유성구 대학로 126, 1층",
      hours: "MON–SUN  12:00 – 21:00",
      tel: "042-567-8901",
      tags: ["Women's", "Knitwear", "Casual Vintage"],
      lat: 36.3619,
      lng: 127.3455,
    },
  ];
  
  // ── 전역 상태
  let map = null;
  let markers = [];
  let infoWindows = [];
  let activeIndex = null;
  let searchCircle = null;
  let searchMarker = null;
  
  // ── 지도 초기화
  function initMap() {
    const center = new naver.maps.LatLng(36.3504, 127.3845);
  
    map = new naver.maps.Map("map", {
      center,
      zoom: 13,
      mapTypeId: naver.maps.MapTypeId.NORMAL,
      mapTypeControl: false,
      zoomControl: true,
      zoomControlOptions: {
        style: naver.maps.ZoomControlStyle.SMALL,
        position: naver.maps.Position.TOP_RIGHT,
      },
      logoControl: false,
      scaleControl: false,
    });
  
    renderStoreList();
    createMarkers();
    bindControls();
  }
  
  // ── 지점 목록 렌더링
  function renderStoreList() {
    const list = document.getElementById("storeList");
    list.innerHTML = "";
  
    STORES.forEach((store, idx) => {
      const li = document.createElement("li");
      li.className = "store-item";
      li.dataset.index = idx;
      li.innerHTML = `
        <div class="store-item-inner">
          <p class="store-number">0${store.id}</p>
          <p class="store-name">${store.name}</p>
          <p class="store-area">${store.area}</p>
          <p class="store-addr-short">${store.address}</p>
        </div>
      `;
      li.addEventListener("click", () => selectStore(idx));
      list.appendChild(li);
    });
  }
  
  // ── 마커 + 인포윈도우 생성
  function createMarkers() {
    STORES.forEach((store, idx) => {
      const position = new naver.maps.LatLng(store.lat, store.lng);
  
      // 커스텀 마커 SVG
      const markerIcon = {
        content: `
          <div class="custom-marker" data-idx="${idx}">
            <div class="marker-dot"></div>
            <div class="marker-label">0${store.id}</div>
          </div>
          <style>
            .custom-marker {
              display: flex;
              flex-direction: column;
              align-items: center;
              cursor: pointer;
            }
            .marker-dot {
              width: 14px;
              height: 14px;
              background: #8b6340;
              border: 2px solid #e8dcc8;
              border-radius: 50%;
              box-shadow: 0 2px 8px rgba(0,0,0,0.4);
              transition: transform 0.2s;
            }
            .custom-marker:hover .marker-dot {
              transform: scale(1.4);
              background: #c9963a;
            }
            .marker-label {
              font-family: 'DM Mono', monospace;
              font-size: 9px;
              color: #a89880;
              letter-spacing: 0.08em;
              margin-top: 3px;
            }
          </style>
        `,
        anchor: new naver.maps.Point(10, 10),
      };
  
      const marker = new naver.maps.Marker({
        position,
        map,
        icon: markerIcon,
        title: store.name,
      });
  
      // 커스텀 인포윈도우
      const infoWindow = new naver.maps.InfoWindow({
        content: buildInfoWindowContent(store),
        borderWidth: 0,
        backgroundColor: "transparent",
        disableAnchor: true,
        pixelOffset: new naver.maps.Point(0, -20),
      });
  
      marker.addListener("click", () => selectStore(idx));
  
      markers.push(marker);
      infoWindows.push(infoWindow);
    });
  }
  
  // ── 인포윈도우 HTML
  function buildInfoWindowContent(store) {
    return `
      <div style="
        background: #221c16;
        border: 1px solid #4a3d32;
        padding: 14px 18px;
        min-width: 220px;
        box-shadow: 0 8px 28px rgba(0,0,0,0.5);
        font-family: 'Cormorant Garamond', Georgia, serif;
      ">
        <p style="
          font-family: 'DM Mono', monospace;
          font-size: 8px;
          letter-spacing: 0.2em;
          color: #c9963a;
          margin-bottom: 6px;
        ">${store.area}</p>
        <p style="
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 16px;
          font-style: italic;
          color: #e8dcc8;
          margin-bottom: 8px;
          line-height: 1.2;
        ">${store.name}</p>
        <p style="font-size: 12.5px; color: #a89880; line-height: 1.5; margin-bottom: 4px;">
          ${store.addressFull}
        </p>
        <p style="font-family: 'DM Mono', monospace; font-size: 10px; color: #8b6340; letter-spacing: 0.05em;">
          ${store.tel}
        </p>
        <div style="
          height: 1px;
          background: #3d3028;
          margin: 10px 0 8px;
        "></div>
        <p style="font-size: 11.5px; color: #6b5c4e; line-height: 1.4;">
          ${store.hours}
        </p>
      </div>
    `;
  }
  
  // ── 지점 선택
  function selectStore(idx) {
    // 이전 활성 상태 해제
    if (activeIndex !== null) {
      document.querySelectorAll(".store-item")[activeIndex]?.classList.remove("active");
      infoWindows[activeIndex]?.close();
    }
  
    activeIndex = idx;
    const store = STORES[idx];
  
    // 리스트 활성화
    const items = document.querySelectorAll(".store-item");
    items[idx]?.classList.add("active");
  
    // 지도 이동 + 인포윈도우 열기
    const pos = new naver.maps.LatLng(store.lat, store.lng);
    map.panTo(pos, { duration: 500, easing: "easeOutCubic" });
    map.setZoom(15, true);
  
    setTimeout(() => {
      infoWindows[idx].open(map, markers[idx]);
    }, 400);
  
    // 좌측 상세 패널 업데이트
    showDetail(store);
  
    // 목록 스크롤 이동
    items[idx]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  
  // ── 상세 패널 표시
  function showDetail(store) {
    const detail = document.getElementById("storeDetail");
    document.getElementById("detailName").textContent = store.name;
    document.getElementById("detailAddr").textContent = store.addressFull;
    document.getElementById("detailHours").textContent = store.hours;
    document.getElementById("detailTel").textContent = store.tel;
  
    const tagsEl = document.getElementById("detailTags");
    tagsEl.innerHTML = store.tags
      .map((t) => `<span class="tag-chip">${t}</span>`)
      .join("");
  
    detail.style.display = "block";
  }
  
  // ── 주소 검색 (Geocoding)
  function searchAddress() {
    const query = document.getElementById("searchInput").value.trim();
    if (!query) return;
  
    naver.maps.Service.geocode({ query }, (status, response) => {
      if (status !== naver.maps.Service.Status.OK || !response.v2.addresses.length) {
        alert("검색 결과가 없습니다.\n주소를 더 구체적으로 입력해 주세요.");
        return;
      }
  
      const result = response.v2.addresses[0];
      const lat = parseFloat(result.y);
      const lng = parseFloat(result.x);
      const pos = new naver.maps.LatLng(lat, lng);
      const radius = parseInt(document.getElementById("radiusSelect").value, 10);
  
      // 기존 검색 요소 제거
      if (searchCircle) searchCircle.setMap(null);
      if (searchMarker) searchMarker.setMap(null);
  
      // 검색 위치 마커
      searchMarker = new naver.maps.Marker({
        position: pos,
        map,
        icon: {
          content: `
            <div style="
              width: 18px; height: 18px;
              background: #c9963a;
              border: 2px solid #e8dcc8;
              border-radius: 50%;
              box-shadow: 0 0 0 4px rgba(201,150,58,0.25);
            "></div>
          `,
          anchor: new naver.maps.Point(9, 9),
        },
        zIndex: 100,
      });
  
      // 반경 원
      searchCircle = new naver.maps.Circle({
        map,
        center: pos,
        radius,
        fillColor: "#8b6340",
        fillOpacity: 0.1,
        strokeColor: "#8b6340",
        strokeOpacity: 0.5,
        strokeWeight: 1.5,
        strokeStyle: "dashed",
      });
  
      map.panTo(pos, { duration: 600 });
      map.setZoom(14, true);
    });
  }
  
  // ── 지도 타입 전환
  function setMapType(type) {
    const typeId =
      type === "satellite"
        ? naver.maps.MapTypeId.HYBRID
        : naver.maps.MapTypeId.NORMAL;
    map.setMapTypeId(typeId);
  
    document.querySelectorAll(".type-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === type);
    });
  }
  
  // ── 이벤트 바인딩
  function bindControls() {
    document.getElementById("searchBtn").addEventListener("click", searchAddress);
  
    document.getElementById("searchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") searchAddress();
    });
  
    document.getElementById("btnNormal").addEventListener("click", () => setMapType("normal"));
    document.getElementById("btnSatellite").addEventListener("click", () => setMapType("satellite"));
  }
  
  // ── 지도 API 로드 후 실행
  window.addEventListener("load", () => {
    if (typeof naver !== "undefined" && naver.maps) {
      initMap();
    } else {
      console.error("Naver Maps API 로드 실패 — API 키를 확인하세요.");
    }
  });