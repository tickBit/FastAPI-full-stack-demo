import { useAuth } from '../contexts/AuthContext';
import { api as axios } from '../utils/api';
import Header from './Header';
import React from 'react';
import { useImage } from '../contexts/ImageContext';
import Dialog from './Dialog';

const Upload = () => {
    
    const { images, setImages } = useImage();
    const { token, isLoggedIn, is_admin } = useAuth();
    const [title, setTitle] = React.useState("");
    const [isError, setIsError] = React.useState(false);
    const [showDialog, setShowDialog] = React.useState(false);
    
    const onOk = () => {
        setShowDialog(false);
        return true;
    }
    
    function handlePreview(event) {
        const file = event.target.files[0];

        // Validate file existence and type
        if (!file) {
            return;
        }

        // Read the file
        const reader = new FileReader();
        reader.onload = () => {
            const imagePreview = document.getElementById("preview");
            imagePreview.src = reader.result;
            imagePreview.style.width = "350px";
            imagePreview.style.height = "350px";
            setIsError(false);
        };
        reader.onerror = () => {
            showTitle("Error reading file");
            setIsError(true);
            setShowDialog(true);
        };
        reader.readAsDataURL(file);
    }
    
    const handleUpload = async(e) => {
        e.preventDefault();
        
        const desc = e.target.desc.value;
        const fileInput = e.target.file;
        const file = fileInput.files[0];
        const imagePreview = document.getElementById("preview");

        const formData = new FormData();
        formData.append("description", desc);
        formData.append("file", file);

        let resp;
        
        try {
            resp = await axios.post(`http://localhost:8000/admin/upload`, formData, {
                headers: { 
                    "Content-Type": "multipart/form-data",
                    "Authorization": `Bearer ${token}`
                },
                withCredentials: false
            });
        } catch (error) {
            console.error("Upload failed:", error.response ? error.response.data.detail : error.message);
            setTitle("Upload failed");
            setIsError(true);
            setShowDialog(true);
            
            document.getElementById("desc").value = "";
            document.getElementById("file").value = "";
            return;
        }
        console.log("Upload successful:", resp.data);
        setTitle("Success!");
        setIsError(false);
        setShowDialog(true);
                
        // add new image to image context
        setImages(prevImages => [...prevImages, resp.data]);
        
        document.getElementById("desc").value = "";
        document.getElementById("file").value = "";
    }
    
    return (
        <>
        <Header />
        <div className="upload-intro">
            <h2>Upload Page (admin only)</h2>
            <p>Here admin users can upload new pictures.</p>
        </div>
        {showDialog === true && isError === false ? <Dialog title={title} onConfirm={onOk} ok="Ok" color="lightgreen" /> : null}
        {showDialog === true && isError === true ? <Dialog title={title} onConfirm={onOk} ok="Ok" color="lightred" /> : null}


        {isLoggedIn === true  && is_admin === "True" ? <>
        <div className="upload">
            <div className="preview-image">
                <div className="preview-image-container">
                    <img id="preview" alt="Preview" />
                </div>
            </div>
            
            <form onSubmit={handleUpload}>
                <div className="form-group">
                    <label>Picture description:</label>
                    <br/>
                    <textarea cols="60" rows="3" name="desc" id="desc" />
                    <br/>
                    <label>Picture File:</label>
                    <br/>
                    <input type="file" name="file" id="file" onChange={handlePreview} />
                    <br/>
                    <button type="submit" className="buttons">Upload Picture</button>
                </div>
            </form>
        </div>
        </>
        : null }
        </>
 
    )
}

export default Upload;
