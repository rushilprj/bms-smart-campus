-- Run as a separate migration and commit before using the new label.
alter type public.user_role add value if not exists 'librarian';
