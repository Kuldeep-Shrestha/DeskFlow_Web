import { useRef, useState } from "react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import UserAvatar from "./UserAvatar";
import { removeAvatar, uploadAvatar } from "../../api/profile";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export default function AvatarUploadCard({ user, onUserUpdated }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (!ALLOWED_TYPES.has(file.type)) {
      setErrorMessage("Please select a PNG, JPG, WebP, or GIF image.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setErrorMessage("Image size must be 2 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const data = await uploadAvatar(file);
      if (data.user) {
        onUserUpdated?.(data.user);
      }
      setSuccessMessage("Profile picture updated.");
    } catch (err) {
      setErrorMessage(err.message || "Could not upload profile picture.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setErrorMessage("");
    setSuccessMessage("");
    setRemoving(true);
    try {
      const data = await removeAvatar();
      if (data.user) {
        onUserUpdated?.(data.user);
      }
      setSuccessMessage("Profile picture removed.");
    } catch (err) {
      setErrorMessage(err.message || "Could not remove profile picture.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-900">Profile Picture</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Upload a JPG, PNG, WebP, or GIF photo (max 2 MB) to personalize your
          account.
        </p>
      </div>

      <div className="mt-4 space-y-4">
        <Alert type="error">{errorMessage}</Alert>
        <Alert type="success">{successMessage}</Alert>

        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <UserAvatar
            name={user?.name}
            avatarUrl={user?.avatar_url}
            size="xl"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              type="button"
              disabled={uploading || removing}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading
                ? "Uploading..."
                : user?.avatar_url
                  ? "Change Photo"
                  : "Upload Photo"}
            </Button>

            {user?.avatar_url && (
              <Button
                type="button"
                variant="outline"
                disabled={uploading || removing}
                onClick={handleRemove}
              >
                {removing ? "Removing..." : "Remove"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
