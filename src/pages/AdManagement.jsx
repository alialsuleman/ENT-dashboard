// AdManagement.jsx
import { useEffect, useState, useCallback } from "react";
import { uploadAdImages, getAdImages, deleteAdImage } from "../api/api";
import "./AdManagement.css";

export default function AdManagement() {
    const [ads, setAds] = useState({});
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [notification, setNotif] = useState(null);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);

    const isAdmin = localStorage.getItem("role") === "ADMIN";
    const baseUrl = "https://srv989117.hstgr.cloud/entelaka/uploads/";

    useEffect(() => {
        if (isAdmin) {
            fetchAds();
        }
    }, [isAdmin]);

    const showNotif = (message, type = "success") => {
        setNotif({ message, type });
        setTimeout(() => setNotif(null), 3000);
    };

    const fetchAds = async () => {
        setLoading(true);
        try {
            const res = await getAdImages();
            setAds(res.data.data || {});
        } catch (error) {
            console.error("Failed to fetch ads:", error);
            showNotif("Failed to load advertisements", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 5) {
            showNotif("You can upload maximum 5 images", "error");
            return;
        }

        // Check current ads count + new files count
        const currentCount = Object.keys(ads).length;
        if (currentCount + files.length > 5) {
            showNotif(`You can only have maximum 5 ads. Current: ${currentCount}`, "error");
            return;
        }

        setSelectedFiles(files);

        // Create preview URLs
        const urls = files.map(file => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) {
            showNotif("Please select images to upload", "error");
            return;
        }

        setUploading(true);
        try {
            await uploadAdImages(selectedFiles);
            await fetchAds(); // Refresh the list
            setSelectedFiles([]);
            setPreviewUrls([]);
            showNotif(`${selectedFiles.length} ad image(s) uploaded successfully!`, "success");
        } catch (error) {
            console.error("Upload failed:", error);
            showNotif("Failed to upload images", "error");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id, imagePath) => {
        if (!window.confirm(`Delete ad image #${id}?`)) return;

        try {
            await deleteAdImage(id);
            await fetchAds(); // Refresh the list
            showNotif("Ad image deleted successfully", "success");
        } catch (error) {
            console.error("Delete failed:", error);
            showNotif("Failed to delete ad image", "error");
        }
    };

    const clearSelection = () => {
        // Clean up preview URLs
        previewUrls.forEach(url => URL.revokeObjectURL(url));
        setSelectedFiles([]);
        setPreviewUrls([]);
    };

    if (!isAdmin) {
        return (
            <div className="admin-page">
                <div className="empty-state">
                    <div className="gold">⛔</div>
                    <p>Access Denied — Only ADMIN can manage advertisements.</p>
                </div>
            </div>
        );
    }

    const adCount = Object.keys(ads).length;
    const remainingSlots = 5 - adCount;

    return (
        <div className="admin-page ads-page">
            {notification && (
                <div className={`notification ${notification.type}`}>
                    {notification.type === "success" ? "✓" : "⚠"} {notification.message}
                </div>
            )}

            {/* Stats Banner */}
            <div className="stats-banner">
                <div className="stat-card">
                    <span className="stat-icon">📸</span>
                    <div className="stat-info">
                        <div className="stat-value">{adCount}/5</div>
                        <div className="stat-label">Active Ads</div>
                    </div>
                </div>
                <div className="stat-card">
                    <span className="stat-icon">✨</span>
                    <div className="stat-info">
                        <div className="stat-value">{remainingSlots}</div>
                        <div className="stat-label">Slots Available</div>
                    </div>
                </div>
            </div>

            {/* Upload Section */}
            <div className="form-card upload-card">
                <h2>Upload New Ad Images</h2>
                <p className="upload-hint">You can upload up to 5 images. Maximum {remainingSlots} more allowed.</p>

                <div className="file-input-wrapper">
                    <label className="file-input-label">
                        <span className="file-icon">📁</span>
                        Choose Images
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileSelect}
                            disabled={remainingSlots === 0}
                            style={{ display: "none" }}
                        />
                    </label>
                    <span className="file-count">
                        {selectedFiles.length} file(s) selected
                    </span>
                </div>

                {/* Preview Grid */}
                {previewUrls.length > 0 && (
                    <div className="preview-grid">
                        <div className="preview-header">
                            <span>Preview ({previewUrls.length} images)</span>
                            <button className="clear-btn" onClick={clearSelection}>Clear All</button>
                        </div>
                        <div className="preview-images">
                            {previewUrls.map((url, index) => (
                                <div key={index} className="preview-item">
                                    <img src={url} alt={`Preview ${index + 1}`} />
                                    <span className="preview-order">{index + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button
                    className="upload-btn"
                    onClick={handleUpload}
                    disabled={uploading || selectedFiles.length === 0 || remainingSlots === 0}
                >
                    {uploading ? (
                        <>
                            <span className="spinner"></span>
                            Uploading...
                        </>
                    ) : (
                        <>📤 Upload Images</>
                    )}
                </button>
            </div>

            {/* Ads Gallery Section */}
            <div className="list-section">
                <h2>Advertisements Gallery</h2>

                {loading ? (
                    <div className="loading">Loading advertisements...</div>
                ) : adCount === 0 ? (
                    <div className="empty-state">
                        <div className="gold">📢</div>
                        <p>No advertisements uploaded yet</p>
                        <small>Upload up to 5 ad images above</small>
                    </div>
                ) : (
                    <div className="ads-grid">
                        {Object.entries(ads).map(([id, path]) => (
                            <div key={id} className="ad-card">
                                <div className="ad-image-wrapper">
                                    <img
                                        src={`${baseUrl}${path}`}
                                        alt={`Ad ${id}`}
                                        onError={(e) => {
                                            e.target.src = "https://placehold.co/400x300/1a3a6b/4d87f7?text=Ad+Image";
                                        }}
                                    />
                                    <div className="ad-overlay">
                                        <button
                                            className="delete-ad-btn"
                                            onClick={() => handleDelete(id, path)}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                                <div className="ad-info">
                                    <span className="ad-id">ID: {id}</span>
                                    <span className="ad-path">{path.split('/').pop()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}