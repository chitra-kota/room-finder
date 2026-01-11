import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function RoomList() {
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setRooms(data);
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Available Rooms</h2>

      {rooms.length === 0 && <p>No rooms found</p>}

      {rooms.map((room) => (
        <div
          key={room.id}
          style={{
            border: "1px solid #ccc",
            padding: 15,
            marginBottom: 15,
          }}
        >
          <h3>{room.title}</h3>
          <p><b>Location:</b> {room.location}</p>
          <p><b>Rent:</b> ₹{room.rent}</p>
          <p><b>Property:</b> {room.property_type}</p>
          <p><b>Tenant:</b> {room.tenant_preference}</p>
          <p><b>Contact:</b> {room.contact_number}</p>
        </div>
      ))}
    </div>
  );
}

export default RoomList;
