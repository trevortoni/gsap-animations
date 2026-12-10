import "./Box.css"

function Box({boxColor}) {
  const styles = {
    backgroundColor: boxColor,
  };

  return (
    <div className="box" style={styles}></div>
  );
}

export default Box