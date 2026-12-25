/* Enquiry forms: sends #enquiry-form through Web3Forms, with an hCaptcha check.
   The access key is meant to be public. It can only send mail to the address it was
   created for. hCaptcha must also be switched on for this form in the Web3Forms
   dashboard, so that posts made by scripts without a solved check are refused. */
(function () {
  var ACCESS_KEY = "WEB3FORMS_ACCESS_KEY";
  var ENDPOINT = "https://api.web3forms.com/submit";
  var THANKS = "Thank you for showing your interest in Make My LMS. We will get in touch with you shortly.";
  var FAILED = "Sorry, your message could not be sent. Please email us at admin@makemylms.com.";

  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var status = document.getElementById("mail-status");
  var button = form.querySelector("button[type=submit]");

  // The normal hCaptcha box is 303px wide, which is too wide for the form on phones.
  var captcha = form.querySelector(".h-captcha");
  if (captcha.clientWidth < 303) captcha.setAttribute("data-size", "compact");

  function problem(field) {
    var value = field.value.trim();
    if (!value) return field.required ? "Please fill in this field" : "";
    if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Please enter a valid email address";
    if (field.id === "phone" && !/^\+?[\d\s()-]{7,20}$/.test(value)) return "Please enter a valid phone number";
    return "";
  }

  function validate() {
    var firstBad = null;
    form.querySelectorAll(".inputText, .textareaText").forEach(function (field) {
      var message = problem(field);
      document.getElementById(field.id + "-error").textContent = message;
      if (message && !firstBad) firstBad = field;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.textContent = "";
    if (!validate()) return;

    var token = window.hcaptcha ? window.hcaptcha.getResponse() : "";
    if (!token) {
      status.textContent = window.hcaptcha ? "Please tick the \"I am human\" box." : FAILED;
      return;
    }

    var data = { access_key: ACCESS_KEY, subject: "Make My LMS website enquiry: " + document.title, from_name: "Make My LMS website", "h-captcha-response": token };
    form.querySelectorAll(".inputText, .textareaText").forEach(function (field) {
      data[field.name] = field.value.trim();
    });
    data.Page = location.href.split(/[?#]/)[0];

    button.disabled = true;
    status.textContent = "Sending...";
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    }).then(function (response) {
      return response.json();
    }).then(function (result) {
      if (!result.success) throw new Error(result.message);
      form.reset();
      status.textContent = THANKS;
    }).catch(function () {
      status.textContent = FAILED;
    }).then(function () {
      button.disabled = false;
      window.hcaptcha.reset();
    });
  });
})();
