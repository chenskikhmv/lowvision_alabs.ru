var $ua = window.navigator.userAgent;
var $msie = $ua.indexOf("MSIE ");
var $special;
var $version = "1.3";

// Не скрываем html - это вызывает моргание экрана

// Функция для удаления классов по маске
function removeClassWild(element, mask) {
  if (!element) return;
  var re = mask.replace(/\*/g, "\\S+");
  var regex = new RegExp("\\b" + re + "", "g");
  var className = element.className || "";
  var matches = className.match(regex);
  if (matches) {
    matches.forEach(function(cls) {
      element.classList.remove(cls);
    });
  }
}

// Функции для работы с cookies
function setCookie(name, value, options) {
  options = options || {};
  var expires = "";
  if (options.expires) {
    if (typeof options.expires === "number") {
      var date = new Date();
      date.setTime(date.getTime() + options.expires * 86400000);
      expires = "; expires=" + date.toUTCString();
    } else {
      expires = "; expires=" + options.expires.toUTCString();
    }
  }
  var path = options.path ? "; path=" + options.path : "";
  var domain = options.domain ? "; domain=" + options.domain : "";
  var secure = options.secure ? "; secure" : "";
  var valueStr = typeof value === "object" ? JSON.stringify(value) : String(value);
  document.cookie = name + "=" + encodeURIComponent(valueStr) + expires + path + domain + secure;
}

function getCookie(name) {
  var nameEQ = name + "=";
  var ca = document.cookie.split(";");
  for (var i = 0; i < ca.length; i++) {
    var c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      var value = decodeURIComponent(c.substring(nameEQ.length, c.length));
      try {
        return JSON.parse(value);
      } catch (e) {
        return value;
      }
    }
  }
  return null;
}

function removeCookie(name, options) {
  options = options || {};
  options.expires = -1;
  setCookie(name, "", options);
}

var special = {
  Reset: function() {
    $special = {
      active: 1,
      color: 1,
      font_family: 1,
      font_size: 2,
      line_height: 2,
      letter_spacing: 1,
      images: 1
    };
    setCookie("special", $special, {path: "/"});
  },
  
  Set: function() {
    var html = document.documentElement;
    var body = document.body;
    
    // Удаляем все классы special-* с html и body
    removeClassWild(html, "special-*");
    removeClassWild(body, "special-*");
    
    // Применяем классы к html
    html.classList.add("special");
    html.classList.add("special-color-" + $special.color);
    html.classList.add("special-font-size-" + $special.font_size);
    html.classList.add("special-font-family-" + $special.font_family);
    html.classList.add("special-line-height-" + $special.line_height);
    html.classList.add("special-letter-spacing-" + $special.letter_spacing);
    
    // Применяем классы к body для изменения фона
    body.classList.add("special");
    body.classList.add("special-color-" + $special.color);
    
    if ($special.images == 0) {
      html.classList.add("special-images-0");
    } else {
      html.classList.remove("special-images-0");
    }
    
    // Обновляем активные кнопки и inline стили панели
    var specialEl = document.getElementById("special");
    if (specialEl) {
      // Обновляем inline стили панели в соответствии с цветовой схемой
      var colorSchemes = {
        1: { bg: "#ffffff", text: "#000000", border: "#000000" },
        2: { bg: "#000000", text: "#ffffff", border: "#ffffff" },
        3: { bg: "#4a90e2", text: "#062042", border: "#062042" },
        4: { bg: "#f7f2e3", text: "#5c4033", border: "#5c4033" },
        5: { bg: "#032a21", text: "#90ee90", border: "#90ee90" }
      };
      var scheme = colorSchemes[$special.color] || colorSchemes[1];
      specialEl.style.setProperty("background", scheme.bg, "important");
      specialEl.style.setProperty("color", scheme.text, "important");
      specialEl.style.setProperty("border-bottom-color", scheme.border, "important");
      
      var buttons = specialEl.querySelectorAll("button");
      buttons.forEach(function(btn) {
        btn.classList.remove("active");
      });
      
      var colorBtn = specialEl.querySelector(".special-color button[value=\"" + $special.color + "\"]");
      if (colorBtn) colorBtn.classList.add("active");
      
      var fontSizeBtn = specialEl.querySelector(".special-font-size button[value=\"" + $special.font_size + "\"]");
      if (fontSizeBtn) fontSizeBtn.classList.add("active");
      
      var fontFamilyBtn = specialEl.querySelector(".special-font-family button[value=\"" + $special.font_family + "\"]");
      if (fontFamilyBtn) fontFamilyBtn.classList.add("active");
      
      var lineHeightBtn = specialEl.querySelector(".special-line-height button[value=\"" + $special.line_height + "\"]");
      if (lineHeightBtn) lineHeightBtn.classList.add("active");
      
      var letterSpacingBtn = specialEl.querySelector(".special-letter-spacing button[value=\"" + $special.letter_spacing + "\"]");
      if (letterSpacingBtn) letterSpacingBtn.classList.add("active");
      
      var imagesBtn = specialEl.querySelector(".special-images button");
      if (imagesBtn) imagesBtn.setAttribute("value", $special.images);
    }
    
    special.ToggleImages();
  },
  
  ToggleImages: function() {
    var images = document.querySelectorAll("img");
    images.forEach(function(img) {
      if ($special.images) {
        if (img.dataset.src) img.setAttribute("src", img.dataset.src);
        if (img.dataset.srcset) img.setAttribute("srcset", img.dataset.srcset);
      } else {
        if (img.getAttribute("src")) img.dataset.src = img.getAttribute("src");
        if (img.getAttribute("srcset")) img.dataset.srcset = img.getAttribute("srcset");
        img.removeAttribute("src");
        img.removeAttribute("srcset");
      }
    });
    
    // Принудительно скрываем фоновые изображения через inline стили
    if (!$special.images) {
      var allElements = document.querySelectorAll("*");
      allElements.forEach(function(el) {
        var bg = window.getComputedStyle(el).backgroundImage;
        if (bg && bg !== "none" && bg !== "initial" && bg !== "inherit") {
          el.dataset.originalBg = bg;
          el.style.backgroundImage = "none";
          el.style.background = "none";
        }
      });
    } else {
      // Восстанавливаем фоновые изображения
      var allElements = document.querySelectorAll("*");
      allElements.forEach(function(el) {
        var originalBg = el.dataset.originalBg;
        if (originalBg) {
          el.style.backgroundImage = originalBg;
          delete el.dataset.originalBg;
        }
      });
    }
  },
  
  Off: function() {
    var specialButton = document.getElementById("specialButton");
    if (specialButton) {
      var html = document.documentElement;
      var body = document.body;
      removeClassWild(html, "special-*");
      removeClassWild(body, "special-*");
      html.classList.remove("special");
      body.classList.remove("special");
      
      if (typeof responsiveVoice !== "undefined" && responsiveVoice.isPlaying()) {
        responsiveVoice.cancel();
      }
      
      var audioElements = document.querySelectorAll("audio");
      audioElements.forEach(function(audio) {
        audio.remove();
      });
      
      var specialEl = document.getElementById("special");
      if (specialEl) specialEl.remove();
      
      removeCookie("special", {path: "/"});
      specialButton.style.display = "";
    } else {
      if ($msie > 0) {
        var url = window.location + "";
        if (url.indexOf("template=") >= 0) {
          window.location = url.replace(/template=\d+/g, "template=0");
        } else {
          window.location = url + "?template=0";
        }
      } else {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", window.location.origin + window.location.pathname, true);
        xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        xhr.onload = function() {
          window.location = window.location.origin + window.location.pathname;
        };
        xhr.send("template=0");
      }
    }
  },
  
  On: function() {
    // Добавляем CSS
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = "//lidrekon.ru/slep/css/special.min.css";
    document.head.appendChild(link);
    
    if (!$special) special.Reset();
    
    var specialButton = document.getElementById("specialButton");
    if (specialButton) {
      $special.active = 1;
      setCookie("special", $special, {path: "/"});
      specialButton.style.display = "none";
    }
    
    document.documentElement.classList.add("special");
    
    // Создаем панель
    var body = document.body;
    var tempDiv = document.createElement("div");
    tempDiv.innerHTML = $tpl;
    var panel = tempDiv.firstElementChild;
    body.insertBefore(panel, body.firstChild);
    
    // Применяем inline стили для защиты от стилей сайта
    if (panel) {
      panel.style.setProperty("position", "fixed", "important");
      panel.style.setProperty("top", "0", "important");
      panel.style.setProperty("left", "0", "important");
      panel.style.setProperty("right", "0", "important");
      panel.style.setProperty("z-index", "999999", "important");
      panel.style.setProperty("display", "block", "important");
      panel.style.setProperty("width", "100%", "important");
      panel.style.setProperty("margin", "0", "important");
      panel.style.setProperty("padding", "12px 0", "important");
      panel.style.setProperty("box-sizing", "border-box", "important");
      panel.style.setProperty("background", "#ffffff", "important");
      panel.style.setProperty("color", "#000000", "important");
      panel.style.setProperty("border-bottom", "2px solid #000000", "important");
      panel.style.setProperty("font-family", "Arial, Helvetica, sans-serif", "important");
      panel.style.setProperty("font-size", "16px", "important");
      panel.style.setProperty("line-height", "1.5", "important");
      panel.style.setProperty("text-align", "center", "important");
      
      // Применяем стили к панели управления
      var specialPanel = panel.querySelector(".special-panel");
      if (specialPanel) {
        specialPanel.style.setProperty("display", "flex", "important");
        specialPanel.style.setProperty("flex-direction", "row", "important");
        specialPanel.style.setProperty("flex-wrap", "wrap", "important");
        specialPanel.style.setProperty("justify-content", "center", "important");
        specialPanel.style.setProperty("align-items", "center", "important");
        specialPanel.style.setProperty("gap", "10px", "important");
        specialPanel.style.setProperty("padding", "0 15px", "important");
        specialPanel.style.setProperty("width", "100%", "important");
        
        // Применяем стили к блокам внутри панели
        var panelDivs = specialPanel.querySelectorAll("> div");
        panelDivs.forEach(function(div) {
          div.style.setProperty("display", "flex", "important");
          div.style.setProperty("flex-direction", "row", "important");
          div.style.setProperty("align-items", "center", "important");
          div.style.setProperty("gap", "8px", "important");
          div.style.setProperty("background", "transparent", "important");
          div.style.setProperty("padding", "8px 14px", "important");
          div.style.setProperty("flex-shrink", "0", "important");
        });
        
        // Применяем стили к кнопкам
        var buttons = specialPanel.querySelectorAll("button");
        buttons.forEach(function(btn) {
          btn.style.setProperty("display", "flex", "important");
          btn.style.setProperty("flex-direction", "column", "important");
          btn.style.setProperty("align-items", "center", "important");
          btn.style.setProperty("justify-content", "center", "important");
          btn.style.setProperty("background", "transparent", "important");
          btn.style.setProperty("border", "2px solid currentColor", "important");
          btn.style.setProperty("min-width", "50px", "important");
          btn.style.setProperty("min-height", "50px", "important");
          btn.style.setProperty("padding", "8px 12px", "important");
          btn.style.setProperty("border-radius", "5px", "important");
          btn.style.setProperty("cursor", "pointer", "important");
          btn.style.setProperty("margin", "0", "important");
          btn.style.setProperty("float", "none", "important");
          btn.style.setProperty("clear", "none", "important");
          btn.style.setProperty("font-weight", "bold", "important");
          btn.style.setProperty("pointer-events", "auto", "important");
        });
      }
    }
    
    special.Set();
    
    // Обработчик кликов
    var specialEl = document.getElementById("special");
    if (specialEl) {
      // Удаляем старый обработчик, если есть
      var oldHandler = specialEl._clickHandler;
      if (oldHandler) {
        specialEl.removeEventListener("click", oldHandler);
      }
      
      // Создаем новый обработчик
      var clickHandler = function(e) {
          e.stopPropagation();
          
          // Находим кнопку, даже если клик по иконке внутри
          var btn = e.target.closest("button");
          if (!btn) {
            // Если клик по иконке или её родителю
            var icon = e.target.closest("i");
            if (icon) {
              btn = icon.closest("button");
            }
            // Если клик по span или другому элементу внутри кнопки
            if (!btn) {
              var clickTarget = e.target;
              while (clickTarget && clickTarget !== specialEl) {
                if (clickTarget.tagName === "BUTTON") {
                  btn = clickTarget;
                  break;
                }
                clickTarget = clickTarget.parentElement;
              }
            }
          }
          if (!btn) return;
          
          var parent = btn.closest("div[class*='special-']");
          if (!parent) return;
          
          var parentClass = parent.className || "";
          
          // Определяем тип из класса - сначала проверяем явные классы
          var type = "";
          if (parent.classList.contains("special-settings")) {
            type = "settings";
          } else if (parent.classList.contains("special-quit")) {
            type = "quit";
          } else if (parent.classList.contains("special-images")) {
            type = "images";
          } else if (parent.classList.contains("special-font-size")) {
            type = "font-size";
          } else if (parent.classList.contains("special-color")) {
            type = "color";
          } else if (parent.classList.contains("special-font-family")) {
            type = "font-family";
          } else if (parent.classList.contains("special-line-height")) {
            type = "line-height";
          } else if (parent.classList.contains("special-letter-spacing")) {
            type = "letter-spacing";
          } else {
            // Пытаемся определить через регулярное выражение
            var matches = parentClass.match(/special-([a-z-]+)/);
            if (matches && matches[1]) {
              type = matches[1];
            }
          }
          
          // Для кнопок в настройках используем data-type родителя
          if (!type) {
            var settingsParent = btn.closest("div[data-type]");
            if (settingsParent) {
              type = settingsParent.getAttribute("data-type");
            }
          }
          
          // Если тип не найден, проверяем классы кнопки напрямую
          if (!type) {
            if (btn.classList.contains("special-reset-btn")) {
              type = "reset";
            } else if (btn.classList.contains("special-close-btn")) {
              type = "close";
            }
          }
          
          // Обработка специальных кнопок
          if (btn.classList.contains("special-reset-btn")) {
            special.Reset();
            special.Set();
            var settingsBody = document.getElementById("special-settings-body");
            if (settingsBody) settingsBody.style.setProperty("display", "none", "important");
            return;
          }
          
          if (btn.classList.contains("special-close-btn")) {
            var settingsBody = document.getElementById("special-settings-body");
            if (settingsBody) settingsBody.style.setProperty("display", "none", "important");
      return;
    }
        
        if (type) {
          var parentButtons = parent.querySelectorAll("button");
          parentButtons.forEach(function(b) {
            b.classList.remove("active");
          });
          
          switch(type) {
            case "color":
              $special.color = parseInt(btn.getAttribute("value"));
              btn.classList.add("active");
              removeClassWild(document.documentElement, "special-color-*");
              removeClassWild(document.body, "special-color-*");
              document.documentElement.classList.add("special-color-" + btn.getAttribute("value"));
              document.body.classList.add("special-color-" + btn.getAttribute("value"));
              special.Set();
              break;
              
            case "fontsize":
            case "font-size":
              $special.font_size = parseInt(btn.getAttribute("value"));
              btn.classList.add("active");
              removeClassWild(document.documentElement, "special-font-size-*");
              document.documentElement.classList.add("special-font-size-" + btn.getAttribute("value"));
              special.Set();
              break;
              
            case "fontfamily":
            case "font-family":
              $special.font_family = parseInt(btn.getAttribute("value"));
              btn.classList.add("active");
              removeClassWild(document.documentElement, "special-font-family-*");
              document.documentElement.classList.add("special-font-family-" + btn.getAttribute("value"));
              special.Set();
              break;
              
            case "lineheight":
            case "line-height":
              $special.line_height = parseInt(btn.getAttribute("value"));
              btn.classList.add("active");
              removeClassWild(document.documentElement, "special-line-height-*");
              document.documentElement.classList.add("special-line-height-" + btn.getAttribute("value"));
              special.Set();
              break;
              
            case "letterspacing":
            case "letter-spacing":
              $special.letter_spacing = parseInt(btn.getAttribute("value"));
              btn.classList.add("active");
              removeClassWild(document.documentElement, "special-letter-spacing-*");
              document.documentElement.classList.add("special-letter-spacing-" + btn.getAttribute("value"));
              special.Set();
              break;
              
            case "images":
              $special.images = $special.images ? 0 : 1;
              btn.setAttribute("value", $special.images);
              setCookie("special", $special, {path: "/"});
              special.ToggleImages();
              special.Set();
              break;
              
            case "settings":
              var settingsBody = document.getElementById("special-settings-body");
              if (settingsBody) {
                var currentDisplay = window.getComputedStyle(settingsBody).display;
                if (currentDisplay === "none" || !currentDisplay) {
                  // Используем setProperty с !important для переопределения CSS
                  settingsBody.style.setProperty("display", "block", "important");
      } else {
                  settingsBody.style.setProperty("display", "none", "important");
                }
              }
              e.preventDefault();
              e.stopPropagation();
              break;
              
            case "settingsclose":
            case "settings-close":
            case "close":
              if (btn.classList.contains("special-close-btn")) {
                var settingsBody = document.getElementById("special-settings-body");
                if (settingsBody) settingsBody.style.setProperty("display", "none", "important");
              }
              break;
              
            case "reset":
              if (btn.classList.contains("special-reset-btn")) {
                special.Reset();
                special.Set();
                var settingsBody = document.getElementById("special-settings-body");
                if (settingsBody) settingsBody.style.setProperty("display", "none", "important");
              }
              break;
              
            case "quit":
              special.Off();
              break;
          }
        }
        
        e.preventDefault();
        e.stopPropagation();
      };
      
      // Сохраняем ссылку на обработчик
      specialEl._clickHandler = clickHandler;
      // Привязываем обработчик
      specialEl.addEventListener("click", clickHandler);
    }
  }
};

// Инициализация
function init() {
  $special = getCookie("special");
  
  var specialButton = document.getElementById("specialButton");
  if (specialButton) {
    var $subversion = "lite";
    if ($special && $special.active) {
      special.On();
    }
    specialButton.addEventListener("click", special.On);
  } else {
    var $subversion = "pro";
    special.On();
  }
  
  console.info("Special version %s (%s).\nUser agent: %s", $version, $subversion || "pro", $ua);
  
  // HTML уже видим, не нужно показывать его обратно
}

// Шаблон панели
var $tpl = '<div id="special">' +
  '<div class="special-panel">' +
    '<div class="special-font-size">' +
      '<span>Размер:</span> ' +
      '<button title="Маленький шрифт" value="1">A</button> ' +
      '<button title="Средний шрифт" value="2">A</button> ' +
      '<button title="Большой шрифт" value="3">A</button>' +
    '</div>' +
    '<div class="special-color">' +
      '<span>Цвет:</span> ' +
      '<button title="Цвет черным по белому" value="1">Аа</button> ' +
      '<button title="Цвет белым по черному" value="2">Аа</button> ' +
      '<button title="Цвет синим по голубому" value="3">Аа</button> ' +
      '<button title="Цвет коричневым по бежевому" value="4">Аа</button> ' +
      '<button title="Цвет зеленым по темно-коричневому" value="5">Аа</button>' +
    '</div>' +
    '<div class="special-images">' +
      '<span>Изображения:</span> ' +
      '<button title="Выключить/включить изображения" value="1"><i class="icon-image"></i></button>' +
    '</div>' +
    '<div class="special-settings">' +
      '<span>Настройки:</span> ' +
      '<button title="Дополнительные настройки"><i class="icon-settings"></i></button>' +
    '</div>' +
    '<div class="special-quit">' +
      '<span>Обычная версия:</span> ' +
      '<button title="Обычная версия сайта"><i class="icon-close"></i></button>' +
    '</div>' +
  '</div>' +
  '<div id="special-settings-body">' +
    '<hr/>' +
    '<h2>Настройки шрифта:</h2>' +
    '<div class="special-font-family">' +
      '<span>Выберите шрифт:</span> ' +
      '<button value="1"><i>Arial</i></button> ' +
      '<button value="2"><i>Times</i></button>' +
    '</div>' +
    '<div class="special-letter-spacing">' +
      '<span>Интервал между буквами (<em>Кернинг</em>):</span> ' +
      '<button value="1"><i>Стандартный</i></button> ' +
      '<button value="2"><i>Средний</i></button> ' +
      '<button value="3"><i>Большой</i></button>' +
    '</div>' +
    '<div class="special-line-height">' +
      '<span>Интервал между строками:</span> ' +
      '<button value="1"><i>Стандартный<br/>интервал</i></button> ' +
      '<button value="2"><i>Полуторный<br/>интервал</i></button> ' +
      '<button value="3"><i>Двойной<br/>интервал</i></button>' +
    '</div>' +
    '<h2>Выбор цветовой схемы:</h2>' +
    '<div class="special-color">' +
      '<button value="1"><i>Черным<br/>по белому</i></button> ' +
      '<button value="2"><i>Белым<br/>по черному</i></button> ' +
      '<button value="3"><i>Темно-синим<br/>по голубому</i></button> ' +
      '<button value="4"><i>Коричневым<br/>по бежевому</i></button> ' +
      '<button value="5"><i>Зеленым<br/>по темно-коричневому</i></button>' +
    '</div>' +
    '<hr/>' +
    '<div class="special-reset">' +
      '<button class="special-reset-btn"><i>Параметры по умолчанию</i></button>' +
    '</div>' +
    '<div class="special-settings-close">' +
      '<button class="special-close-btn"><i>Закрыть</i></button>' +
    '</div>' +
  '</div>' +
'</div>';

// Запуск при загрузке DOM
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
