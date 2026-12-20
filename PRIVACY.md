# Privacy notes for testing

Use fictional data. This is an engineering inventory, not a legal privacy notice.

- A local journal contains names, optional cropped avatar photos, timestamps, medicine labels, optional quantities, notes and author labels. These are stored as ordinary app or browser data without application-level encryption. A person with access to the unlocked app can view them. Removing app data deletes local entries.
- The private web edition stores the journal server-side, including chosen profile pictures. Authorized paired adults can read, edit and delete entries. A one-time pairing code does not itself grant access to the private site. The web client stores preferences and any expressly saved offline draft locally. Use your own device.
- Voice input is optional. The browser or Android speech provider may process audio remotely. The journal does not store recordings. It shows the proposed entry for review. Avoid speaking unrelated personal details.
- Never include health data, account identifiers, access tokens, private keys or real family photos in GitHub issues or test fixtures.

## Future Google Drive and OneDrive integration

No Google or Microsoft account is connected in this release. Sign-in, file authorization and family sharing are distinct actions. The following design is proposed, not implemented.

1. Keep the local journal usable without a sign-in. Offer cloud backup as opt-in. Explain exactly which records and photos would leave the device.
2. Use the provider's official client and a registered OAuth application for each platform. Request only application-folder access where possible. Do not embed client secrets or store access tokens in the journal. Handle revocation, expiry and device loss.
3. For backups, protect content before upload using a reviewed, maintained encryption library and an explicit recovery process. Keep revision metadata and handle interrupted uploads. Test restore using fictional entries. Let people disconnect and delete a backup.
4. Keep shared-family permissions separate. Google Drive appDataFolder files cannot be shared directly with a second parent. Never silently overwrite a more recent entry from another device. For real-time sharing, use a permissioned journal with individual accounts and explicit invitations.
5. Before public release, review child and adult data handling, consent, retention, processor agreements, deletion, export, incident response and platform requirements.

[Google identity](https://developers.google.com/identity/siwg/integrate) · [Drive app data](https://developers.google.com/workspace/drive/api/guides/appdata) · [Microsoft Graph app folder](https://learn.microsoft.com/graph/onedrive-sharepoint-appfolder)
