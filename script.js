
// =====================================
// 1. 取得 HTML 元素
// =====================================

const dayButtons = document.getElementById("dayButtons");
const weekRange = document.getElementById("weekRange");
const selectedDateText = document.getElementById("selectedDate");
const selectedDaySummary = document.getElementById("selectedDaySummary");

const scheduleList = document.getElementById("scheduleList");
const emptyMessage = document.getElementById("emptyMessage");

const eventForm = document.getElementById("eventForm");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");
const eventStart = document.getElementById("eventStart");
const eventEnd = document.getElementById("eventEnd");
const eventCategory = document.getElementById("eventCategory");
const eventNote = document.getElementById("eventNote");

const startHour = document.getElementById("startHour");
const endHour = document.getElementById("endHour");

const todayDate = document.getElementById("todayDate");
const todayReminder = document.getElementById("todayReminder");
const reminderMessage = document.getElementById("reminderMessage");


// =====================================
// 2. 日期工具
// =====================================

// 日期轉成文字
function dateToString(date) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// 文字轉成日期
function stringToDate(value) {

    const parts = value.split("-").map(Number);

    return new Date(parts[0], parts[1] - 1, parts[2]);
}

// 取得星期一
function getMonday(date) {

    const result = new Date(date);

    result.setHours(0, 0, 0, 0);

    const day = result.getDay();

    const difference = day === 0 ? -6 : 1 - day;

    result.setDate(result.getDate() + difference);

    return result;
}


// =====================================
// 3. localStorage 資料保存
// =====================================

function loadData(key, defaultValue) {

    try {

        const data = localStorage.getItem(key);

        return data === null ? defaultValue : JSON.parse(data);

    } catch (error) {

        console.error("讀取資料失敗", error);

        return defaultValue;

    }

}

// 載入行程
let events = loadData("weeklyEvents", []);

// 載入時間設定
let settings = loadData("weeklySettings", {
    start: "08:00",
    end: "22:00"
});

// 顯示時間設定
startHour.value = settings.start;
endHour.value = settings.end;

// 儲存行程
function saveEvents() {

    try {

        localStorage.setItem(
            "weeklyEvents",
            JSON.stringify(events)
        );

    } catch (error) {

        alert("資料儲存失敗！");

    }

}

// 儲存時間
function saveSettings() {

    localStorage.setItem(
        "weeklySettings",
        JSON.stringify(settings)
    );

}


// =====================================
// 4. 日期變數
// =====================================

const today = new Date();

today.setHours(0, 0, 0, 0);

let selectedDate = new Date(today);

let currentMonday = getMonday(today);

let editingId = null;

const notifiedEvents = new Set();


// =====================================
// 5. 顯示一週七天
// =====================================

function showWeek() {

    dayButtons.innerHTML = "";

    const names = [
        "星期一", "星期二", "星期三",
        "星期四", "星期五", "星期六", "星期日"
    ];

    const selectedString = dateToString(selectedDate);

    for (let i = 0; i < 7; i++) {

        const date = new Date(currentMonday);

        date.setDate(date.getDate() + i);

        const dateString = dateToString(date);

        // 計算當天行程數量
        const count = events.filter(function(event) {
            return event.date === dateString;
        }).length;

        const button = document.createElement("button");

        button.className = "day-btn";

        button.innerHTML = `
            <span>${names[i]}</span>
            <span>${date.getDate()}</span>
            <small>${count} 項</small>
        `;

        if (dateString === selectedString) {
            button.classList.add("active");
        }

        if (dateString === dateToString(today)) {
            button.classList.add("today");
        }

        button.addEventListener("click", function() {

            selectedDate = new Date(date);

            showAll();

        });

        dayButtons.appendChild(button);

    }

    const sunday = new Date(currentMonday);

    sunday.setDate(sunday.getDate() + 6);

    weekRange.textContent =
        dateToString(currentMonday) + " ～ " + dateToString(sunday);

}


// =====================================
// 6. 顯示每日行程
// =====================================

function showSchedule() {

    scheduleList.innerHTML = "";

    const selectedString = dateToString(selectedDate);

    const dayEvents = events
        .filter(function(event) {
            return event.date === selectedString;
        })
        .sort(function(a, b) {
            return a.start.localeCompare(b.start);
        });

    selectedDateText.textContent = selectedString;

    selectedDaySummary.textContent =
        "今天共有 " + dayEvents.length + " 個行程";

    emptyMessage.hidden = dayEvents.length > 0;

    const categoryClass = {
        "課程": "category-course",
        "讀書": "category-study",
        "運動": "category-sport",
        "休閒": "category-leisure",
        "其他": "category-other"
    };

    dayEvents.forEach(function(event) {

        const card = document.createElement("div");

        card.className = "event-card";

        card.classList.add(
            categoryClass[event.category] || "category-other"
        );

        const time = document.createElement("div");

        time.className = "event-time";

        time.textContent = event.start + " ～ " + event.end;

        const info = document.createElement("div");

        info.className = "event-info";

        const title = document.createElement("h4");

        title.textContent =
            event.name + "（" + event.category + "）";

        info.appendChild(title);

        if (event.note) {

            const note = document.createElement("p");

            note.textContent = event.note;

            info.appendChild(note);

        }

        // 超出自訂時間時顯示提示
        if (
            event.start < settings.start ||
            event.end > settings.end
        ) {

            const warning = document.createElement("p");

            warning.textContent = "此行程在自訂顯示時間以外";

            info.appendChild(warning);

        }

        // 修改按鈕
        const editBtn = document.createElement("button");

        editBtn.textContent = "修改";

        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", function() {
            editEvent(event.id);
        });

        // 刪除按鈕
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "刪除";

        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            deleteEvent(event.id);
        });

        card.appendChild(time);
        card.appendChild(info);
        card.appendChild(editBtn);
        card.appendChild(deleteBtn);

        scheduleList.appendChild(card);

    });

}


// =====================================
// 7. 新增行程
// =====================================

eventForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const name = eventName.value.trim();
    const date = eventDate.value;
    const start = eventStart.value;
    const end = eventEnd.value;
    const category = eventCategory.value;
    const note = eventNote.value.trim();

    if (name === "") {

        alert("請輸入行程名稱！");
        return;

    }

    if (!date || !start || !end) {

        alert("請填寫完整日期與時間！");
        return;

    }

    if (end <= start) {

        alert("結束時間必須晚於開始時間！");
        return;

    }

    if (editingId !== null) {

        // 修改原本行程
        events = events.map(function(event) {

            if (event.id === editingId) {

                return {
                    ...event,
                    name,
                    date,
                    start,
                    end,
                    category,
                    note
                };

            }

            return event;

        });

        alert("行程修改成功！");

    } else {

        // 建立新行程
        const newEvent = {
            id: String(Date.now()) + Math.random(),
            name,
            date,
            start,
            end,
            category,
            note
        };

        events.push(newEvent);

        alert("行程新增成功！");

    }

    saveEvents();

    selectedDate = stringToDate(date);

    currentMonday = getMonday(selectedDate);

    resetForm();

    showAll();

});


// =====================================
// 8. 修改行程
// =====================================

function editEvent(id) {

    const event = events.find(function(item) {
        return item.id === id;
    });

    if (!event) return;

    editingId = id;

    eventName.value = event.name;
    eventDate.value = event.date;
    eventStart.value = event.start;
    eventEnd.value = event.end;
    eventCategory.value = event.category;
    eventNote.value = event.note || "";

    document.getElementById("formTitle").textContent = "✏️ 修改行程";

    document.getElementById("saveEventBtn").textContent = "儲存修改";

    document.getElementById("cancelEditBtn").hidden = false;

    document.getElementById("formSection").scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================
// 9. 刪除行程
// =====================================

function deleteEvent(id) {

    if (!confirm("確定要刪除這個行程嗎？")) {
        return;
    }

    events = events.filter(function(event) {
        return event.id !== id;
    });

    saveEvents();

    showAll();

}


// =====================================
// 10. 重設表單
// =====================================

function resetForm() {

    eventForm.reset();

    editingId = null;

    document.getElementById("formTitle").textContent = "➕ 新增行程";

    document.getElementById("saveEventBtn").textContent = "儲存行程";

    document.getElementById("cancelEditBtn").hidden = true;

    eventDate.value = dateToString(selectedDate);

}

document.getElementById("cancelEditBtn").addEventListener("click", function() {

    resetForm();

});


// =====================================
// 11. 上一週、下一週、本週
// =====================================

document.getElementById("prevWeekBtn").addEventListener("click", function() {

    selectedDate.setDate(selectedDate.getDate() - 7);

    currentMonday = getMonday(selectedDate);

    resetForm();

    showAll();

});

document.getElementById("nextWeekBtn").addEventListener("click", function() {

    selectedDate.setDate(selectedDate.getDate() + 7);

    currentMonday = getMonday(selectedDate);

    resetForm();

    showAll();

});

document.getElementById("thisWeekBtn").addEventListener("click", function() {

    selectedDate = new Date(today);

    currentMonday = getMonday(today);

    resetForm();

    showAll();

});


// =====================================
// 12. 自訂時間
// =====================================

document.getElementById("applyTimeBtn").addEventListener("click", function() {

    const start = startHour.value;
    const end = endHour.value;

    if (!start || !end || end <= start) {

        alert("請設定正確的時間範圍！");
        return;

    }

    settings.start = start;
    settings.end = end;

    saveSettings();

    alert("時間設定已儲存！");

    showSchedule();

});


// =====================================
// 13. 今日行程提醒
// =====================================

function showTodayReminder() {

    const now = new Date();

    const todayString = dateToString(now);

    todayDate.textContent = "今天是 " + todayString;

    const list = events
        .filter(function(event) {
            return event.date === todayString;
        })
        .sort(function(a, b) {
            return a.start.localeCompare(b.start);
        });

    todayReminder.innerHTML = "";

    if (list.length === 0) {

        todayReminder.textContent = "今天沒有安排行程！🌱";

        return;

    }

    list.forEach(function(event) {

        const item = document.createElement("div");

        item.className = "reminder-item";

        const title = document.createElement("strong");

        title.textContent =
            event.start + " ～ " + event.end + "　" + event.name;

        const category = document.createElement("p");

        category.textContent = "分類：" + event.category;

        item.appendChild(title);

        item.appendChild(category);

        todayReminder.appendChild(item);

    });

}


// =====================================
// 14. 開啟瀏覽器通知
// =====================================

document.getElementById("notificationBtn").addEventListener("click", async function() {

    if (!("Notification" in window)) {

        alert("瀏覽器不支援通知功能！");
        return;

    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {

        reminderMessage.textContent =
            "通知已開啟，請保持網頁開啟。";

    } else {

        reminderMessage.textContent =
            "尚未允許通知。";

    }

});


// =====================================
// 15. 檢查即將開始的行程
// =====================================

function checkUpcomingEvents() {

    if (
        !("Notification" in window) ||
        Notification.permission !== "granted"
    ) {
        return;
    }

    const now = new Date();

    const todayString = dateToString(now);

    events.forEach(function(event) {

        if (event.date !== todayString) return;

        const parts = event.start.split(":");

        const eventTime = new Date(now);

        eventTime.setHours(
            Number(parts[0]),
            Number(parts[1]),
            0,
            0
        );

        const difference =
            (eventTime.getTime() - now.getTime()) / 60000;

        const reminderId = event.id + "-" + event.date;

        if (
            difference >= 0 &&
            difference <= 10 &&
            !notifiedEvents.has(reminderId)
        ) {

            notifiedEvents.add(reminderId);

            new Notification("📅 行程即將開始", {
                body: event.name + " 將在 " + event.start + " 開始！"
            });

        }

    });

}


// =====================================
// 16. 更新所有畫面
// =====================================

function showAll() {

    showWeek();

    showSchedule();

    showTodayReminder();

}


// =====================================
// 17. 網站啟動
// =====================================

resetForm();

showAll();

// 每 30 秒檢查一次行程提醒
setInterval(function() {

    showTodayReminder();

    checkUpcomingEvents();

}, 30000);
