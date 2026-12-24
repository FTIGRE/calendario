import { useState } from "react";
import Sky from "./components/Sky.jsx";
import Calendar from "./scenes/Calendar.jsx";
import Path from "./scenes/Path.jsx";
import Pride from "./scenes/Pride.jsx";
import Know from "./scenes/Know.jsx";
import Stars from "./scenes/Stars.jsx";
import Cinema from "./scenes/Cinema.jsx";
import Scratch from "./scenes/Scratch.jsx";
import Gumball from "./scenes/Gumball.jsx";
import MusicBox from "./scenes/MusicBox.jsx";
import Moment from "./scenes/Moment.jsx";
import Maze from "./scenes/Maze.jsx";
import Tree from "./scenes/Tree.jsx";

export default function App() {
  const [scene, setScene] = useState("calendar");
  const [sparks, setSparks] = useState([]);

  const spark = (event) => {
    if (event.target.closest("button")) return;
    const id = crypto.randomUUID();
    setSparks((list) => [...list.slice(-18), { id, x: event.clientX, y: event.clientY }]);
    setTimeout(() => {
      setSparks((list) => list.filter((item) => item.id !== id));
    }, 700);
  };

  return (
    <div className="app" onClick={spark}>
      <Sky />
      {sparks.map((item) => (
        <span key={item.id} className="spark" style={{ left: item.x - 4, top: item.y - 4 }} />
      ))}
      <div style={{ width: "min(920px, 100%)" }}>
        {scene === "calendar" && (
          <Calendar onOpen={(box) => setScene(box.scene)} />
        )}
        {scene === "path" && <Path onBack={() => setScene("calendar")} />}
        {scene === "pride" && <Pride onBack={() => setScene("calendar")} />}
        {scene === "know" && <Know onBack={() => setScene("calendar")} />}
        {scene === "stars" && <Stars onBack={() => setScene("calendar")} />}
        {scene === "cinema" && <Cinema onBack={() => setScene("calendar")} />}
        {scene === "scratch" && <Scratch onBack={() => setScene("calendar")} />}
        {scene === "gumball" && <Gumball onBack={() => setScene("calendar")} />}
        {scene === "musicbox" && <MusicBox onBack={() => setScene("calendar")} />}
        {scene === "moment" && <Moment onBack={() => setScene("calendar")} />}
        {scene === "maze" && <Maze onBack={() => setScene("calendar")} />}
        {scene === "tree" && <Tree onBack={() => setScene("calendar")} />}
      </div>
    </div>
  );
}

