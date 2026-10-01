// src/component/EditProfileModal.js
async function handleSave() {
  let imageUrl = user.profile_img;

  if (croppedBlob) {
    const fileName = `${idAcc}_${Date.now()}.png`;
    // อัปโหลดไฟล์ไปยัง Storage Bucket ชื่อ 'profile'
    const { data, error } = await supabase.storage
      .from("profile")
      .upload(fileName, croppedBlob, { upsert: true });

    if (!error) {
      const { data: urlData } = supabase.storage.from("profile").getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }
  }

  // อัปเดตข้อมูลกลับไปยังตาราง Account
  const { error: updateError } = await supabase
    .from("Account")
    .update({ name, surname, profile_img: imageUrl })
    .eq("idacc", idAcc);

  if (!updateError) {
    onSave(); // เรียก function เพื่อ refresh ข้อมูลหน้าหลัก
    onClose(); // ปิด modal
  }
}