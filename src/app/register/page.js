const handleSubmit = async (e) => {
  e.preventDefault();

  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });

  const data = await res.json();

  if (data.success) {
    // 🔥 ใส่ตรงนี้เลย
    localStorage.setItem("shop", JSON.stringify(data.shop));

    // 🔥 แล้วพาไปหน้า myshop
    window.location.href = "/myshop";
  } else {
    alert(data.error);
  }
};