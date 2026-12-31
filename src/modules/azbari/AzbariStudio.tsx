import { FlavourAir } from "../../shared/FlavourAir";
import Showcase from "../../shared/Showcase";
export default function AzbariStudio() {
  return (
    <Showcase
      id="azbari"
      slides={[
        [
          "فراولة",
          "فراولة طازجة، حليب بارد وكريمة مخفوقة",
          "#ff8fa8",
          "azbari/milk1.webp",
        ],
        [
          "شوكولاتة",
          "شوكولاتة داكنة مع كريمة ورقاقات كاكاو",
          "#dba178",
          "azbari/milk0.webp",
        ],
        [
          "كيوي",
          "كيوي منعش مع كريمة وصوص الكيوي",
          "#b8e856",
          "azbari/milk2.webp",
        ],
        [
          "مانجو",
          "قطع مانجو وصوص مانجو فوق الكريمة",
          "#ffbd38",
          "azbari/milk3.webp",
        ],
        [
          "توت أزرق",
          "توت أزرق مع كريمة وصوص التوت",
          "#b6a1ff",
          "azbari/milk4.webp",
        ],
        [
          "فستق",
          "كريمة الفستق ورشّة فستق مجروش",
          "#afd572",
          "azbari/milk5.webp",
        ],
      ]}
    >
      {i => <FlavourAir flavour={["strawberry", "choco", "kiwi", "mango", "blueberry", "pistachio"][i]} />}
    </Showcase>
  );
}
