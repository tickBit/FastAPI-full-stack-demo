const Dialog = (props) => {
        
    const handleYes = () => {
        
        return props.onConfirm && props.onConfirm();
    }
    
    const handleNo = () => {
        
        return props.onCancel && props.onCancel();
    }
    
    return (
        <>
            <div className="dialog" style={{"--dialog-accent": props.color}}>
                <h2>{props.title}</h2>
                <button className="buttons" onClick={handleYes} >{props.ok}</button>
                {props.no !== undefined ? <><button className="buttons" onClick={handleNo} >{props.no}</button></> : null}
            </div>
        </>
    )
    
}

export default Dialog;
