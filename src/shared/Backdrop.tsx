import "./backdrop.css";

type Props = {
  variant: "table" | "shake" | "gelato";
  colour: string;
  selection: string;
};

// Sufrah's rotating table and Sakba's layered liquid sweep, behind the artwork.
export function Backdrop({ variant, colour, selection }: Props) {
  return (
    <div aria-hidden="true" className={"scene-backdrop scene-" + variant}
      style={{ backgroundColor: variant === "table" ? undefined : colour }}>
      <div key={selection} className="scene-change">
        {variant === "table" ? <div className="table-disc" /> : (
          <>
            <div className="cream-swell" />
            <div className="cream-wave" />
            <div className="cream-wave echo" />
          </>
        )}
      </div>
    </div>
  );
}
