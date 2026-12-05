/* Aperture / Connect: compose a message locally, then open the chosen channel. */
(() => {
  const form = document.getElementById("connect-form");
  if (!form) return;

  const message = form.querySelector("#cn-message");
  const counter = form.querySelector("#cn-count");
  const status = form.querySelector("#cn-status");
  const submit = form.querySelector("#cn-submit");
  const name = form.querySelector("#cn-name");
  const email = form.querySelector("#cn-email");
  const radios = Array.from(form.querySelectorAll('input[name="channel"]'));

  const channels = {
    x: { label: "Open X message", name: "X", url: "https://x.com/messages" },
    linkedin: { label: "Open LinkedIn message", name: "LinkedIn", url: "https://www.linkedin.com/messaging/" },
    email: { label: "Open email", name: "email", url: "mailto:hello@example.com" },
    instagram: { label: "Open Instagram message", name: "Instagram", url: "https://www.instagram.com/direct/inbox/" }
  };

  const selected = () => radios.find((radio) => radio.checked)?.value || "x";

  function updateChannel() {
    submit.textContent = channels[selected()].label;
    status.textContent = "";
  }

  radios.forEach((radio) => radio.addEventListener("change", updateChannel));

  message.addEventListener("input", () => {
    counter.textContent = `${message.value.length} / ${message.maxLength}`;
    message.setCustomValidity("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = message.value.trim();

    if (!text) {
      message.setCustomValidity("Write a message first.");
      message.reportValidity();
      return;
    }
    message.setCustomValidity("");

    const channel = selected();
    const lines = [text];
    if (name.value.trim()) lines.push("", `— ${name.value.trim()}`);
    if (email.value.trim()) lines.push(email.value.trim());
    const composed = lines.join("\n");

    if (channel === "email") {
      const subject = encodeURIComponent(`Message from ${name.value.trim() || "your website"}`);
      const body = encodeURIComponent(composed);
      status.textContent = "Opening your mail app…";
      window.location.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
      return;
    }

    window.open(channels[channel].url, "_blank", "noopener,noreferrer");

    try {
      await navigator.clipboard.writeText(composed);
      status.textContent = `Message copied. Paste it into your ${channels[channel].name} direct message.`;
    } catch {
      message.focus();
      message.select();
      status.textContent = "Message ready. Copy it, then paste it into your direct message.";
    }
  });

  counter.textContent = `0 / ${message.maxLength}`;
  updateChannel();
})();
