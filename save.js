// Progress save (sirf GitHub Pages / normal browser ke liye).
// Preview build mein ye file nahi hoti, tab game bina save ke chalta hai.
(function () {
  var KEY = 'patang-wars-save-v1';
  var store = null;
  try { store = window.localStorage; store.setItem(KEY + '-test', '1'); store.removeItem(KEY + '-test'); } catch (e) { store = null; }
  window.PatangStore = {
    available: !!store,
    load: function () { if (!store) return null; try { return JSON.parse(store.getItem(KEY)); } catch (e) { return null; } },
    save: function (data) { if (!store) return; try { store.setItem(KEY, JSON.stringify(data)); } catch (e) {} },
    clear: function () { if (store) try { store.removeItem(KEY); } catch (e) {} },
  };
})();
