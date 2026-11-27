// all notices are stored in the browser using localStorage
var notices = JSON.parse(localStorage.getItem("notices")) || [];
var currentTab = "active";

// sample notices (only added when there are no notices yet)
if (notices.length == 0) {
  notices = [
    {
      id: 1, title: "Mid Term Exam Schedule",
      desc: "Mid term exams will start from 25 November. Check your roll number and room on the portal.",
      category: "Exam", priority: "High", pub: "2026-11-10", exp: "2026-12-05",
      author: "Admin", audience: "Student", pinned: true, archived: false, fileName: "", fileData: ""
    },
    {
      id: 2, title: "Scholarship Applications Open",
      desc: "Students with CGPA above 8.0 can apply for the merit scholarship before the last date.",
      category: "Scholarship", priority: "Medium", pub: "2026-11-12", exp: "2026-12-20",
      author: "Faculty", audience: "Student", pinned: false, archived: false, fileName: "", fileData: ""
    },
    {
      id: 3, title: "Faculty Meeting",
      desc: "All faculty members must attend the department meeting on Friday at 11 AM in Room 301.",
      category: "General", priority: "High", pub: "2026-11-14", exp: "2026-12-01",
      author: "Admin", audience: "Faculty", pinned: false, archived: false, fileName: "", fileData: ""
    },
    {
      id: 4, title: "Submit Internal Marks",
      desc: "Faculty should upload internal assessment marks to the portal before the deadline.",
      category: "Exam", priority: "Medium", pub: "2026-11-13", exp: "2026-11-30",
      author: "Admin", audience: "Faculty", pinned: false, archived: false, fileName: "", fileData: ""
    },
    {
      id: 5, title: "Budget Approval for Lab Equipment",
      desc: "Admin staff to review and approve the new lab equipment purchase request.",
      category: "General", priority: "High", pub: "2026-11-11", exp: "2026-12-15",
      author: "Admin", audience: "Admin", pinned: false, archived: false, fileName: "", fileData: ""
    },
    {
      id: 6, title: "Annual Tech Fest",
      desc: "The department tech fest will be held next month. Everyone is welcome to participate.",
      category: "Event", priority: "Low", pub: "2026-11-09", exp: "2026-12-30",
      author: "Faculty", audience: "All", pinned: false, archived: false, fileName: "", fileData: ""
    },
    {
      id: 7, title: "Old Project Submission",
      desc: "This notice has already expired, so it appears in the Archive tab.",
      category: "Class", priority: "Low", pub: "2026-10-01", exp: "2026-10-20",
      author: "Faculty", audience: "All", pinned: false, archived: false, fileName: "", fileData: ""
    }
  ];
  saveData();
}

function saveData() {
  localStorage.setItem("notices", JSON.stringify(notices));
}

function today() {
  return new Date().toISOString().split("T")[0];
}

// role based publishing: only Faculty and Admin can create notices
function changeRole() {
  var role = document.getElementById("role").value;
  if (role == "Student") {
    document.getElementById("formBox").style.display = "none";
  } else {
    document.getElementById("formBox").style.display = "block";
  }
  showNotices();
}

function addNotice() {
  var title = document.getElementById("title").value;
  var desc = document.getElementById("desc").value;
  var pub = document.getElementById("pubDate").value;
  var exp = document.getElementById("expDate").value;

  if (title == "" || desc == "") {
    alert("Please enter title and description");
    return;
  }
  if (pub == "") {
    pub = today();
  }
  if (exp != "" && exp < pub) {
    alert("Expiry date cannot be before publish date");
    return;
  }

  var notice = {
    id: Date.now(),
    title: title,
    desc: desc,
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    audience: document.getElementById("audience").value,
    pub: pub,
    exp: exp,
    author: document.getElementById("role").value,
    pinned: false,
    archived: false,
    fileName: "",
    fileData: ""
  };

  var f = document.getElementById("file").files[0];
  if (f) {
    if (f.size > 500000) {
      alert("File too big (max 500 KB)");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      notice.fileName = f.name;
      notice.fileData = reader.result;
      finishAdd(notice);
    };
    reader.readAsDataURL(f);
  } else {
    finishAdd(notice);
  }
}

function finishAdd(notice) {
  notices.push(notice);
  saveData();
  document.getElementById("title").value = "";
  document.getElementById("desc").value = "";
  document.getElementById("file").value = "";
  document.getElementById("pubDate").value = "";
  document.getElementById("expDate").value = "";
  showNotices();
}

// a notice is in the archive if archived manually or expired
function isArchived(n) {
  if (n.archived) return true;
  if (n.exp != "" && n.exp < today()) return true;
  return false;
}

function setTab(t) {
  currentTab = t;
  document.getElementById("tabActive").className = (t == "active") ? "active" : "";
  document.getElementById("tabArchive").className = (t == "archive") ? "active" : "";
  showNotices();
}

function togglePin(id) {
  for (var i = 0; i < notices.length; i++) {
    if (notices[i].id == id) {
      notices[i].pinned = !notices[i].pinned;
    }
  }
  saveData();
  showNotices();
}

function archiveNotice(id) {
  for (var i = 0; i < notices.length; i++) {
    if (notices[i].id == id) {
      notices[i].archived = true;
    }
  }
  saveData();
  showNotices();
}

function deleteNotice(id) {
  if (!confirm("Delete this notice?")) {
    return;
  }
  var temp = [];
  for (var i = 0; i < notices.length; i++) {
    if (notices[i].id != id) {
      temp.push(notices[i]);
    }
  }
  notices = temp;
  saveData();
  showNotices();
}

function showNotices() {
  var role = document.getElementById("role").value;
  var word = document.getElementById("search").value.toLowerCase();
  var cat = document.getElementById("filterCat").value;
  var list = document.getElementById("list");
  var html = "";

  // pinned notices first, then newest publish date
  var sorted = notices.slice().sort(function (a, b) {
    if (a.pinned != b.pinned) {
      return a.pinned ? -1 : 1;
    }
    return b.pub.localeCompare(a.pub);
  });

  var count = 0;
  for (var i = 0; i < sorted.length; i++) {
    var n = sorted[i];
    var arch = isArchived(n);

    // show notices only to the right audience
    var aud = n.audience || "All";
    if (role == "Student" && aud != "All" && aud != "Student") continue;
    if (role == "Faculty" && aud == "Admin") continue;

    if (currentTab == "active" && arch) continue;
    if (currentTab == "archive" && !arch) continue;
    if (currentTab == "active" && n.pub > today()) continue; // not published yet
    if (cat != "All" && n.category != cat) continue;
    if (word != "" && (n.title + " " + n.desc).toLowerCase().indexOf(word) == -1) continue;

    count++;
    html += '<div class="notice ' + n.priority + (n.pinned ? ' pinned' : '') + '">';
    html += '<h3>' + (n.pinned ? '📌 ' : '') + n.title + '</h3>';
    html += '<p>' + n.desc + '</p>';
    html += '<p class="small">Category: ' + n.category + ' | Priority: ' + n.priority +
            ' | Published: ' + n.pub + ' | Expires: ' + (n.exp || "Never") +
            ' | Posted by: ' + n.author + ' | For: ' + aud + '</p>';
    if (n.fileName != "") {
      html += '<p><a href="' + n.fileData + '" download="' + n.fileName + '">Download: ' + n.fileName + '</a></p>';
    }
    if (role != "Student") {
      html += '<button onclick="togglePin(' + n.id + ')">' + (n.pinned ? 'Unpin' : 'Pin') + '</button>';
      if (!arch) {
        html += '<button onclick="archiveNotice(' + n.id + ')">Archive</button>';
      }
    }
    if (role == "Admin") {
      html += '<button onclick="deleteNotice(' + n.id + ')">Delete</button>';
    }
    html += '</div>';
  }

  if (count == 0) {
    html = "<p>No notices found.</p>";
  }
  list.innerHTML = html;
}

changeRole();