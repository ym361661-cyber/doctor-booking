// @ts-nocheck
/* =================================
   رابط Google Sheets
================================= */

const GOOGLE_SCRIPT_URL =
"https://script.google.com/macros/s/AKfycbwlJjVFdo7UyEQbnt40Sif-iNm3l0MsJ1pdvp7GmWR1pGkVT8oZS3iO8a9YMYxyiWlvnA/exec";


/* =================================
   إرسال البيانات إلى Google Sheets
================================= */

function sendToGoogleSheets(data, messageElement) {

    if (!GOOGLE_SCRIPT_URL) {
        messageElement.textContent = "رابط الإرسال غير موجود.";
        return;
    }

    messageElement.textContent = "جاري إرسال البيانات...";

    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
    })
    .then(function() {
        messageElement.textContent =
            "تم إرسال محاولة الإرسال. راجعي Google Sheets للتأكد من وصول البيانات.";
    })
    .catch(function() {
        messageElement.textContent =
            "تعذر إتمام محاولة الإرسال. حاولي مرة أخرى.";
    });
}


/* =================================
   1- نظام حجز المواعيد
================================= */

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const message = document.getElementById("message");

        const name = bookingForm.querySelector('[name="name"]');
        const phone = bookingForm.querySelector('[name="phone"]');
        const date = bookingForm.querySelector('[name="date"]');
        const service = bookingForm.querySelector('[name="service"]');
        const notes = bookingForm.querySelector('[name="message"]');

        if (!name || !phone || !date || !service || !message) {
            if (message) {
                message.textContent = "فيه بيانات ناقصة في نموذج الحجز.";
            }
            return;
        }

        if (
            !name.value.trim() ||
            !phone.value.trim() ||
            !date.value ||
            !service.value
        ) {
            message.textContent =
                "من فضلك اكملي البيانات المطلوبة.";
            return;
        }

        // التحقق من رقم الموبايل المصري

        const phoneNumber = phone.value.trim();

        const egyptianPhoneRegex = /^(010|011|012|015)[0-9]{8}$/;

        if (!egyptianPhoneRegex.test(phoneNumber)) {
            message.textContent =
                "من فضلك أدخلي رقم موبايل مصري صحيح مكوّن من 11 رقمًا.";
            return;
        }

        // التأكد من عدم اختيار تاريخ قديم

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        const todayString = `${year}-${month}-${day}`;

        if (date.value < todayString) {
            message.textContent =
                "لا يمكن اختيار تاريخ قديم.";
            return;
        }

        sendToGoogleSheets({
            type: "booking",
            name: name.value.trim(),
            phone: phoneNumber,
            date: date.value,
            service: service.value,
            message: notes ? notes.value.trim() : ""
        }, message);

    });
}


/* =================================
   2- نظام تقييم الخدمات
================================= */

let selectedRating = 0;

const stars = document.querySelectorAll(".stars button");
const sendRating = document.getElementById("sendRating");
const ratingMessage = document.getElementById("ratingMessage");
const ratingText = document.getElementById("ratingText");


stars.forEach(function(star) {

    star.addEventListener("click", function() {

        selectedRating = Number(star.dataset.rating);

        stars.forEach(function(item) {

            const value = Number(item.dataset.rating);

            item.style.color =
                value <= selectedRating ? "#ffc107" : "#bdbdbd";

        });

        if (ratingMessage) {
            ratingMessage.textContent = "";
        }

    });

});


if (sendRating && ratingMessage) {

    sendRating.addEventListener("click", function() {

        if (selectedRating === 0) {

            ratingMessage.textContent =
                "اختاري عدد النجوم أولاً ⭐";

            return;
        }

        // التقييم الأقل من 4 نجوم

        if (selectedRating < 4) {

            ratingMessage.innerHTML = `
                <div style="font-size:35px;">☹️</div>

                <p>إيه اللي معجبكيش في خدماتنا؟</p>

                <textarea
                    id="reasonText"
                    placeholder="احكيلنا إيه اللي نقدر نحسنه..."
                    style="width:100%;min-height:90px;padding:10px;box-sizing:border-box;"
                ></textarea>

                <button
                    type="button"
                    id="sendReason"
                    class="btn"
                >
                    إرسال الملاحظة
                </button>

                <p id="reasonStatus"></p>
            `;

            document.getElementById("sendReason")
                .addEventListener("click", function() {

                    const reason =
                        document.getElementById("reasonText").value.trim();

                    const reasonStatus =
                        document.getElementById("reasonStatus");

                    if (!reason) {

                        reasonStatus.textContent =
                            "اكتبي سبب التقييم أولاً.";

                        return;
                    }

                    sendToGoogleSheets({
                        type: "rating",
                        rating: selectedRating,
                        message: reason
                    }, reasonStatus);

                });

            return;
        }

        // التقييم 4 أو 5 نجوم

        sendToGoogleSheets({
            type: "rating",
            rating: selectedRating,
            message: ratingText ? ratingText.value.trim() : ""
        }, ratingMessage);

        showConfetti();

    });

}


/* =================================
   3- الاحتفال بالتقييمات المرتفعة
================================= */

function showConfetti() {

    const style = document.createElement("style");

    style.textContent = `
        .confetti-piece {
            position: fixed;
            top: -20px;
            width: 10px;
            height: 14px;
            z-index: 99999;
            pointer-events: none;
            animation: confettiFall 3s linear forwards;
        }

        @keyframes confettiFall {
            to {
                transform: translateY(110vh) rotate(720deg);
                opacity: 0;
            }
        }
    `;

    document.head.appendChild(style);

    const colors = [
        "#ff3b30",
        "#ffcc00",
        "#34c759",
        "#007aff",
        "#af52de",
        "#ff2d55"
    ];

    for (let i = 0; i < 100; i++) {

        const piece = document.createElement("span");

        piece.className = "confetti-piece";

        piece.style.left = Math.random() * 100 + "vw";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDelay =
            Math.random() * 1.5 + "s";

        document.body.appendChild(piece);

        setTimeout(function() {
            piece.remove();
        }, 4500);

    }

}


/* =================================
   4- منع اختيار تاريخ قديم
================================= */

/* =================================
   منع التواريخ القديمة وأيام الجمعة
================================= */

const bookingDate = document.getElementById("bookingDate");

if (bookingDate) {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    bookingDate.min = `${year}-${month}-${day}`;

    bookingDate.addEventListener("change", function() {

        const selectedDate = new Date(bookingDate.value + "T12:00:00");

        if (selectedDate.getDay() === 5) {
            bookingDate.value = "";
            alert("يوم الجمعة إجازة، اختاري يومًا آخر ❤️");
        }

    });

}

if (bookingDate) {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    bookingDate.min = `${year}-${month}-${day}`;

}
// ===== عرض تقييمات العملاء =====

function displayCustomerReview(review) {
    const container = document.getElementById("reviewsContainer");

    if (!container || !review) return;

    const emptyMessage = container.querySelector(".empty-reviews");
    if (emptyMessage) {
        emptyMessage.remove();
    }

    const card = document.createElement("div");
    card.className = "review-card";

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.textContent = "★".repeat(review.rating);

    const title = document.createElement("h3");
    title.textContent = "عميل من عملائنا";

    const comment = document.createElement("p");
    comment.textContent = review.message || "شكرًا لمشاركتنا رأيك.";

    card.appendChild(title);
    card.appendChild(stars);
    card.appendChild(comment);

    container.prepend(card);
}

/* ===== تفاعلات إضافية لموقع Smile Care ===== */

document.addEventListener("DOMContentLoaded", function () {

    // ظهور الأقسام تدريجيًا أثناء التمرير
    const sections = document.querySelectorAll(
        ".section, .hero, .doctor-section, .reviews-section"
    );

    sections.forEach(function (section) {
        section.style.opacity = "0";
        section.style.transform = "translateY(25px)";
        section.style.transition = "opacity 0.7s ease, transform 0.7s ease";
    });

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    sections.forEach(function (section) {
        observer.observe(section);
    });

    // زر الرجوع لأعلى الصفحة
    const topButton = document.createElement("button");
    topButton.textContent = "↑";
    topButton.setAttribute("aria-label", "الرجوع لأعلى الصفحة");

    topButton.style.cssText = `
        position: fixed;
        bottom: 25px;
        left: 20px;
        width: 48px;
        height: 48px;
        border: none;
        border-radius: 50%;
        background: #12696e;
        color: white;
        font-size: 25px;
        cursor: pointer;
        box-shadow: 0 5px 18px rgba(0,0,0,.15);
        display: none;
        z-index: 9999;
    `;

    document.body.appendChild(topButton);

    window.addEventListener("scroll", function () {
        topButton.style.display =
            window.scrollY > 300 ? "block" : "none";
    });

    topButton.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // تأثير الضغط على كروت الخدمات
    document.querySelectorAll(".service-card").forEach(function (card) {
        card.addEventListener("click", function () {
            card.style.transform = "scale(0.97)";

            setTimeout(function () {
                card.style.transform = "";
            }, 180);
        });
    });

    // حركة ناعمة عند الضغط على روابط الأقسام
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            const target = document.querySelector(link.getAttribute("href"));

            if (target) {
                event.preventDefault();
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

});

/* ===== SMILE CARE - MULTI PAGE NAVIGATION ===== */

document.addEventListener("DOMContentLoaded", function () {

    const pageLinks = {
        "الرئيسية": "index.html",
        "الرئيسيه": "index.html",
        "الخدمات": "services.html",
        "خدماتنا": "services.html",
        "عن الدكتور": "about.html",
        "عن العيادة": "about.html",
        "احجز الآن": "booking.html",
        "احجز الان": "booking.html",
        "الحجز": "booking.html"
    };

    document.querySelectorAll("header a, nav a").forEach(function (link) {
        const title = link.textContent.trim();

        if (pageLinks[title]) {
            link.href = pageLinks[title];
        }
    });

});

/* ===== SMILE CARE - PAGE NAVIGATION ===== */

document.addEventListener("DOMContentLoaded", function () {

    const pages = {
        home: "index.html",
        services: "services.html",
        doctor: "about.html",
        booking: "booking.html"
    };

    document.querySelectorAll("header a, nav a").forEach(link => {
        const text = link.textContent.trim();

        if (text.includes("الرئيسية")) {
            link.href = pages.home;
        } else if (text.includes("الخدمات") || text.includes("خدماتنا")) {
            link.href = pages.services;
        } else if (text.includes("الدكتور") || text.includes("العيادة")) {
            link.href = pages.doctor;
        } else if (text.includes("الحجز") || text.includes("احجز")) {
            link.href = pages.booking;
        }
    });

});

