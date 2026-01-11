import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function App() {
  /* ---------------- STATES ---------------- */

  const [rooms, setRooms] = useState([]);

  const [form, setForm] = useState({
    title: "",
    location: "",
    rent: "",
    property_type: "",
    tenant_preference: "",
    contact_number: "",
  });

  const [imageFile, setImageFile] = useState(null);

  // filters
  const [searchLocation, setSearchLocation] = useState("");
  const [minRent, setMinRent] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [tenant, setTenant] = useState("");

  /* ---------------- FETCH ROOMS ---------------- */

  const fetchRooms = async () => {
    let query = supabase.from("rooms").select("*");

    if (searchLocation)
      query = query.ilike("location", `%${searchLocation}%`);
    if (minRent) query = query.gte("rent", minRent);
    if (maxRent) query = query.lte("rent", maxRent);
    if (propertyType) query = query.eq("property_type", propertyType);
    if (tenant) query = query.eq("tenant_preference", tenant);

    const { data, error } = await query.order("created_at", {
      ascending: false,
    });

    if (error) {
      console.error(error);
    } else {
      setRooms(data || []);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  /* ---------------- FORM HANDLERS ---------------- */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------------- ADD ROOM ---------------- */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert("Please select an image");
      return;
    }

    // 1️⃣ Upload image
    const fileName = `${Date.now()}_${imageFile.name}`;

    const { error: uploadError } = await supabase.storage
      .from("room-images")
      .upload(fileName, imageFile);

    if (uploadError) {
      console.error(uploadError);
      alert("❌ Image upload failed");
      return;
    }

    // 2️⃣ Get public URL
    const { data: urlData } = supabase.storage
      .from("room-images")
      .getPublicUrl(fileName);

    // 3️⃣ Insert room
    const { error } = await supabase.from("rooms").insert([
      {
        title: form.title,
        location: form.location,
        rent: Number(form.rent),
        property_type: form.property_type,
        tenant_preference: form.tenant_preference,
        contact_number: form.contact_number,
        image_url: urlData.publicUrl,
      },
    ]);

    if (error) {
      console.error(error);
      alert("❌ Error adding room");
    } else {
      alert("✅ Room added successfully");

      setForm({
        title: "",
        location: "",
        rent: "",
        property_type: "",
        tenant_preference: "",
        contact_number: "",
      });
      setImageFile(null);
      fetchRooms();
    }
  };

  /* ---------------- DELETE ROOM ---------------- */

  const deleteRoom = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("rooms")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      alert("❌ Failed to delete room");
    } else {
      alert("✅ Room deleted successfully");

      // UI update
      setRooms((prev) => prev.filter((room) => room.id !== id));
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div style={{ padding: 30, maxWidth: 900, margin: "auto" }}>
      <h1>Room Finder Application</h1>

      {/* ---------- FILTERS ---------- */}
      <div style={{ border: "1px solid #ccc", padding: 20, marginBottom: 30 }}>
        <h3>Search Filters</h3>

        <input
          placeholder="Search by Location"
          value={searchLocation}
          onChange={(e) => setSearchLocation(e.target.value)}
        />
        <br /><br />

        <input
          type="number"
          placeholder="Min Rent"
          value={minRent}
          onChange={(e) => setMinRent(e.target.value)}
        />
        <br /><br />

        <input
          type="number"
          placeholder="Max Rent"
          value={maxRent}
          onChange={(e) => setMaxRent(e.target.value)}
        />
        <br /><br />

        <select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
        >
          <option value="">Property Type</option>
          <option value="1BHK">1BHK</option>
          <option value="2BHK">2BHK</option>
          <option value="3BHK">3BHK</option>
        </select>
        <br /><br />

        <select value={tenant} onChange={(e) => setTenant(e.target.value)}>
          <option value="">Tenant Preference</option>
          <option value="Family">Family</option>
          <option value="Bachelor">Bachelor</option>
          <option value="Girls">Girls</option>
          <option value="Working">Working</option>
        </select>
        <br /><br />

        <button onClick={fetchRooms}>Apply Filters</button>
      </div>

      {/* ---------- ROOMS LIST ---------- */}
      <h2>Available Rooms</h2>

      {rooms.map((room) => (
        <div
          key={room.id}
          style={{
            border: "1px solid black",
            padding: 20,
            marginBottom: 20,
          }}
        >
          {room.image_url && (
            <img
              src={room.image_url}
              alt="Room"
              style={{ width: "100%", maxWidth: 300 }}
            />
          )}

          <h3>{room.title}</h3>
          <p><b>Location:</b> {room.location}</p>
          <p><b>Rent:</b> ₹{room.rent}</p>
          <p><b>Property:</b> {room.property_type}</p>
          <p><b>Tenant:</b> {room.tenant_preference}</p>
          <p><b>Contact:</b> {room.contact_number}</p>

          {/* DELETE BUTTON */}
          <button
            onClick={() => deleteRoom(room.id)}
            style={{
              background: "red",
              color: "white",
              border: "none",
              padding: "6px 12px",
              cursor: "pointer",
              marginTop: "10px",
            }}
          >
            Delete
          </button>
        </div>
      ))}

      {/* ---------- ADD ROOM ---------- */}
      <hr />
      <h2>Add Room (Owner)</h2>

      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} /><br /><br />
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} /><br /><br />
        <input name="rent" type="number" placeholder="Rent" value={form.rent} onChange={handleChange} /><br /><br />
        <input name="property_type" placeholder="Property Type" value={form.property_type} onChange={handleChange} /><br /><br />
        <input name="tenant_preference" placeholder="Tenant Preference" value={form.tenant_preference} onChange={handleChange} /><br /><br />
        <input name="contact_number" placeholder="Contact Number" value={form.contact_number} onChange={handleChange} /><br /><br />

        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
        <br /><br />

        <button type="submit">Add Room</button>
      </form>
    </div>
  );
}

export default App;
