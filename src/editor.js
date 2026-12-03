const state = { projects: [], selected: 0, dirty: false, busy: false };
const list = document.getElementById("project-list");
const form = document.getElementById("editor-form");
const status = document.getElementById("status");
const title = document.getElementById("current-title");
const saveButton = document.getElementById("save-button");
const sketches = [["house","房间草图"],["table","沙龙记录"],["pencil","训练营草稿"],["books","知识库索引"],["leaf","联系印样"]];

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char];
  });
}
function current() { return state.projects[state.selected]; }
function setStatus(message, kind) {
  status.textContent = message;
  status.className = "status" + (kind ? " " + kind : "");
}
function markDirty() {
  state.dirty = true;
  saveButton.disabled = false;
  setStatus("有尚未保存的修改");
}
function mediaRows(project) {
  if (!project.media || !project.media.length) return '<p class="empty-media">还没有图片或视频，上传后会显示在项目详情里。</p>';
  return project.media.map(function (item, index) {
    var preview = item.type === "image"
      ? '<img class="media-preview" src="' + escapeHtml(item.src) + '" alt="">'
      : (item.type === "video" ? '<div class="media-preview video-preview">视频</div>' : '<div class="media-preview video-preview">PDF</div>');
    var altInput = item.type === "image"
      ? '<input aria-label="图片替代文字" data-media-index="' + index + '" data-media-field="alt" placeholder="图片的无障碍说明" value="' + escapeHtml(item.alt || "") + '">'
      : "";
    return '<div class="media-row">' + preview +
      '<div class="media-fields"><input aria-label="媒体说明" data-media-index="' + index + '" data-media-field="caption" placeholder="说明文字（可选）" value="' + escapeHtml(item.caption || "") + '">' +
      altInput + '<small class="help">' + escapeHtml(item.src) + '</small></div>' +
      '<button class="remove-button" type="button" data-action="remove-media" data-index="' + index + '" aria-label="移除此媒体">×</button></div>';
  }).join("");
}
function linkRows(project) {
  if (!project.links || !project.links.length) return '<p class="empty-media">还没有外部链接。</p>';
  return project.links.map(function (link, index) {
    return '<div class="link-row">' +
      '<input aria-label="链接名称" data-link-index="' + index + '" data-link-field="label" placeholder="例如：项目演示" value="' + escapeHtml(link.label) + '">' +
      '<input aria-label="链接地址" data-link-index="' + index + '" data-link-field="url" type="url" placeholder="https://…" value="' + escapeHtml(link.url) + '">' +
      '<button class="remove-button" type="button" data-action="remove-link" data-index="' + index + '" aria-label="移除此链接">×</button></div>';
  }).join("");
}
function render() {
  var project = current();
  list.innerHTML = state.projects.map(function (item, index) {
    return '<div class="project-item">' +
      '<button class="project-select' + (index === state.selected ? " active" : "") + '" type="button" data-action="select" data-index="' + index + '">' +
      escapeHtml(item.title || "未命名项目") + '</button>' +
      '<button class="order-button" type="button" data-action="up" data-index="' + index + '" aria-label="上移" ' + (index === 0 ? "disabled" : "") + '>↑</button>' +
      '<button class="order-button" type="button" data-action="down" data-index="' + index + '" aria-label="下移" ' + (index === state.projects.length - 1 ? "disabled" : "") + '>↓</button></div>';
  }).join("");
  if (!project) {
    form.innerHTML = "";
    title.textContent = "没有项目";
    return;
  }
  title.textContent = project.title || "未命名项目";
  var sketchOptions = sketches.map(function (option) {
    return '<option value="' + option[0] + '"' + (project.sketch === option[0] ? " selected" : "") + '>' + option[1] + '</option>';
  }).join("");
  form.innerHTML =
    '<section class="form-section"><h3 class="section-title">项目文字</h3>' +
      '<div class="fields-grid">' +
        '<div class="field"><label for="field-title">项目名称</label><input id="field-title" data-field="title" maxlength="120" value="' + escapeHtml(project.title) + '"></div>' +
        '<div class="field"><label for="field-english">英文标题</label><textarea id="field-english" data-field="english" maxlength="120">' + escapeHtml(project.english) + '</textarea></div>' +
        '<div class="field"><label for="field-kind">分类标签</label><input id="field-kind" data-field="kind" maxlength="80" value="' + escapeHtml(project.kind) + '"></div>' +
        '<div class="field"><label for="field-subtitle">一句话摘要</label><input id="field-subtitle" data-field="subtitle" maxlength="240" value="' + escapeHtml(project.subtitle) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="field-body">项目介绍</label><textarea id="field-body" data-field="body" maxlength="5000">' + escapeHtml(project.body) + '</textarea><p class="help">详情页会保留换行。</p></div>' +
      '<div class="fields-grid">' +
        '<div class="field"><label for="field-sketch">项目册视觉模板</label><select id="field-sketch" data-field="sketch">' + sketchOptions + '</select></div>' +
        '<div class="field"><label for="field-ink">项目强调色</label><div class="color-row"><input id="field-ink" type="color" data-field="ink" value="' + escapeHtml(project.ink) + '"><span class="help">' + escapeHtml(project.ink) + '</span></div></div>' +
      '</div></section>' +
    '<section class="form-section"><h3 class="section-title">项目链接</h3>' +
      '<div class="repeat-list" id="link-list">' + linkRows(project) + '</div>' +
      '<button class="secondary-button add-link" type="button" data-action="add-link">＋ 添加链接</button></section>' +
    '<section class="form-section"><h3 class="section-title">图片与视频</h3>' +
      '<div class="repeat-list" id="media-list">' + mediaRows(project) + '</div>' +
      '<div class="upload-actions"><button class="secondary-button" type="button" data-action="upload-image">上传图片</button> ' +
      '<button class="secondary-button" type="button" data-action="upload-video">上传视频</button> ' +
      '<button class="secondary-button" type="button" data-action="upload-pdf">上传 PDF</button></div>' +
      '<p class="help">支持 JPG、PNG、WebP、GIF 图片、MP4/WebM 视频和 PDF；单个文件上限 300 MB。</p></section>' +
    '<section class="form-section"><button class="secondary-button danger" type="button" data-action="delete-project">删除这个项目</button>' +
      '<p class="save-note">保存会写入本机项目文件。发布前运行 <code>npm run build</code>，再将生成的 <code>dist</code> 目录部署到网站托管平台。</p></section>';
  saveButton.disabled = state.busy || !state.dirty;
}
async function load() {
  try {
    var response = await fetch("/__editor/projects");
    var data = await response.json();
    if (!response.ok) throw new Error(data.error || "无法读取项目。");
    state.projects = data.projects;
    state.dirty = false;
    render();
    setStatus("已连接本机项目文件", "success");
  } catch (error) {
    setStatus(error.message + " 请先用 npm run dev 启动本地网站，再打开 /editor.html。", "error");
  }
}
async function save() {
  state.busy = true;
  saveButton.disabled = true;
  setStatus("正在保存…");
  try {
    var response = await fetch("/__editor/projects", {
      method: "PUT", headers: {"Content-Type":"application/json"}, body: JSON.stringify(state.projects),
    });
    var data = await response.json();
    if (!response.ok) throw new Error(data.error || "保存失败。");
    state.dirty = false;
    setStatus("已保存 " + data.count + " 个项目。重新构建并发布即可更新网站。", "success");
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    state.busy = false;
    saveButton.disabled = !state.dirty;
  }
}
async function upload(file, fallbackType) {
  if (!file) return;
  setStatus("正在上传 " + file.name + "…");
  try {
    var response = await fetch("/__editor/upload", {
      method: "POST",
      headers: {"Content-Type": file.type || (fallbackType === "pdf" ? "application/pdf" : (fallbackType === "video" ? "video/mp4" : "image/jpeg"))},
      body: file,
    });
    var result = await response.json();
    if (!response.ok) throw new Error(result.error || "上传失败。");
    current().media = current().media || [];
    current().media.push({type:result.type,src:result.src,alt:"",caption:""});
    markDirty();
    render();
    setStatus("上传完成。记得保存项目修改。", "success");
  } catch (error) {
    setStatus(error.message, "error");
  }
}
function updateField(target) {
  var project = current();
  if (!project) return;
  if (target.dataset.field) {
    project[target.dataset.field] = target.value;
    if (target.dataset.field === "title") {
      var nameButton = list.querySelector('.project-select[data-index="' + state.selected + '"]');
      if (nameButton) nameButton.textContent = target.value || "未命名项目";
      title.textContent = target.value || "未命名项目";
    }
    if (target.dataset.field === "ink") target.nextElementSibling.textContent = target.value;
  } else if (target.dataset.linkIndex !== undefined) {
    project.links[Number(target.dataset.linkIndex)][target.dataset.linkField] = target.value;
  } else if (target.dataset.mediaIndex !== undefined) {
    project.media[Number(target.dataset.mediaIndex)][target.dataset.mediaField] = target.value;
  } else return;
  markDirty();
}
list.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  var index = Number(button.dataset.index);
  if (button.dataset.action === "select") { state.selected = index; render(); }
  if (button.dataset.action === "up" && index > 0) {
    [state.projects[index - 1], state.projects[index]] = [state.projects[index], state.projects[index - 1]];
    state.selected = index - 1; markDirty(); render();
  }
  if (button.dataset.action === "down" && index < state.projects.length - 1) {
    [state.projects[index + 1], state.projects[index]] = [state.projects[index], state.projects[index + 1]];
    state.selected = index + 1; markDirty(); render();
  }
});
form.addEventListener("input", function (event) { updateField(event.target); });
form.addEventListener("change", function (event) { updateField(event.target); });
form.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-action]");
  if (!button) return;
  var project = current();
  var index = Number(button.dataset.index);
  switch (button.dataset.action) {
    case "add-link":
      project.links = project.links || []; project.links.push({label:"",url:""}); markDirty(); render(); break;
    case "remove-link":
      project.links.splice(index, 1); markDirty(); render(); break;
    case "remove-media":
      project.media.splice(index, 1); markDirty(); render(); break;
    case "upload-image": document.getElementById("image-input").click(); break;
    case "upload-video": document.getElementById("video-input").click(); break;
    case "upload-pdf": document.getElementById("pdf-input").click(); break;
    case "delete-project":
      if (state.projects.length < 2) { setStatus("至少保留一个项目。", "error"); break; }
      if (window.confirm("确定删除“" + project.title + "”吗？保存后此项目会从网站移除。")) {
        state.projects.splice(state.selected, 1);
        state.selected = Math.min(state.selected, state.projects.length - 1);
        markDirty(); render();
      }
      break;
  }
});
document.getElementById("image-input").addEventListener("change", function (event) {
  upload(event.target.files[0], "image"); event.target.value = "";
});
document.getElementById("video-input").addEventListener("change", function (event) {
  upload(event.target.files[0], "video"); event.target.value = "";
});
document.getElementById("pdf-input").addEventListener("change", function (event) {
  upload(event.target.files[0], "pdf"); event.target.value = "";
});
document.getElementById("add-project").addEventListener("click", function () {
  if (state.projects.length >= 6) { setStatus("最多支持六个项目。", "error"); return; }
  var usedSlots = state.projects.map(function (item) { return item.imageIndex; });
  var nextSlot = [0,1,2,3,4,5].find(function (slot) { return !usedSlots.includes(slot); });
  state.projects.push({title:"新项目",english:"",kind:"PROJECT",ink:"#456457",sketch:"house",imageIndex:nextSlot,subtitle:"",body:"",links:[],media:[]});
  state.selected = state.projects.length - 1;
  markDirty(); render();
  form.querySelector('[data-field="title"]').focus();
});
saveButton.addEventListener("click", save);
window.addEventListener("beforeunload", function (event) {
  if (state.dirty) { event.preventDefault(); event.returnValue = ""; }
});
load();