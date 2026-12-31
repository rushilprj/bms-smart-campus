# BMS Smart Campus · Developer guide

**B. M. Shah Mahavidyalaya, Ziliya** • React + TypeScript + Vite + Supabase • [Base 04f24c0](https://github.com/rushilprj/bms-smart-campus/tree/04f24c0c3f2114eae42e9913c6c7608f95f11419)

કોડમાં ફેરફાર કરવા માટે પહેલાં સ્ક્રીનનું નામ કે URL શોધો. નીચેની **ફાઇલ અને લાઇન નંબર** પર ક્લિક કરવાથી પ્રોજેક્ટની સંબંધિત ફાઇલ ખોલી શકશો. ZIPમાં README અને src ફોલ્ડર સાથે રાખો. તમારી કૉપીમાં ફેરફાર કરવા VS Codeમાં `package.json` ધરાવતું ફોલ્ડર ખોલો. પ્રોજેક્ટની ZIPમાં તે `bms` છે.

[Library, CMS અને code map](#library-and-public-staff) · [Supabase setup](#library-backend-setup) · [આવૃત્તિમાં navigation અને formનાં ફેરફાર](#navigation-and-forms) · [બધા modules](#site-map)

**દાખલો — HODની Student Searchમાં Roll Number ઉમેરવો છે.** `Ctrl+P` દબાવો, `src/pages/hod/HodStudentsPage.tsx:131` પેસ્ટ કરો અને Enter દબાવો. [HodStudentsPage.tsx:127–132](src/pages/hod/HodStudentsPage.tsx#L127-L132) માં શોધની શરતો છે. [HodStudentsPage.tsx:444](src/pages/hod/HodStudentsPage.tsx#L444) માં search fieldનું label છે. [ચોક્કસ કોડ અને ટેસ્ટ જુઓ](#roll-number-search).

| મારે કયો કોડ બદલવો છે? | અહીંથી શરૂ કરો |
| --- | --- |
| Library, Librarian account, multiple books, return, sale કે staff visibility | [Library and public staff](#library-and-public-staff) |
| કોઈપણ પાનાનો URL, component અથવા કોને access છે | [39 routes અને ફાઇલોના સીધા links](#site-map) |
| ચાલતા ઉદાહરણથી કોડ બદલતાં શીખવું છે | [Copy and edit](#copy-and-edit) |
| લોગો, હેડર, મેનુ, હોમપેજ, ફોનની ડિઝાઇન કે SEO | [Public website](#public-website) |
| બેનર, શિક્ષકના જાહેર ફોટા, ગેલેરી, સંપર્કની માહિતી | [Website CMS](#website-cms) |
| Login, password, roles, sidebar, mobile More કે dashboard cards | [Login and dashboards](#login-and-dashboards) |
| Student registrationના સાત steps, ફોટો, required fields કે approval | [Registration code](#registration-code) અને [Student management](#student-management) |
| Faculty account, Semester Teacher, course, subjects | [Faculty and academics](#faculty-and-academics) |
| Attendance, timetable, leave, notices, calendar કે complaints | [Academic workflows](#academic-workflows) |
| Supabase table, API, upload, data types કે serverમાં થતો ફેરફાર | [Data and backend](#data-and-backend) |
| નવું પાનું ઉમેરવું, ચલાવવું અને test કરવું | [Adding a page](#adding-a-page) અને [Developer setup](#developer-setup) |
| પેનલના buttonsથી રોજિંદું કામ કરવું છે | [Operator guide](#operator-guide) |

## Library and public staff

**ઝડપથી ચકાસવું હોય તો** ZIP extract કરીને સૌથી બહારનું `index.html` ખોલો. ઉપરથી **Librarian → Issue books** ખોલો. પહેલા વિદ્યાર્થી Asha Patel (BRS001) પસંદ કરો. બે પુસ્તકો એકસાથે આપો. એકમાં તારીખ રાખો અને બીજામાં **None** રાખો. ઉપરથી **Student → My Library Books** ખોલીને નોંધો જુઓ. **Librarian → Returns** માંથી એક જ પુસ્તક પરત લો. **Student → Return history** માં તે એક જ પુસ્તક મળશે. આ બધી ક્રિયાઓ એક જ browser tabમાં કરો. Reload કરતાં નમૂનો ફરી મૂળ સ્થિતિમાં આવે છે. Login, photo storage અને server પર લખાણ આ નમૂનામાં બંધ છે.

| કોનું કામ | ક્યાંથી કરવું | અધિકાર |
| --- | --- | --- |
| HOD | **More → Librarians** અને **Library** | નામ, ઈમેલ અને પાસવર્ડથી Librarian બનાવવું. પુસ્તક આપવું, પરત લેવું, વેચાણ, history અને Website CMS સંભાળવું. |
| Librarian | **Login → Faculty Login → Librarian** | HODએ આપેલો ઈમેલ અને પાસવર્ડ. Library desk અને પોતાની profile સુધી પ્રવેશ. |
| Student / Faculty | Dashboard → **My Library Books** | પોતાના ચાલુ પુસ્તકો અને **Return history** જોવી. અન્ય વાચકો કે ખરીદનારની માહિતી દેખાતી નથી. |
| બહારની વ્યક્તિ | Librarian → **Book sale** | કોલેજના login વગર ખરીદી શકે છે. નોંધ Librarian કે HOD કરે છે. |

**પુસ્તક આપવું** — નામ, ID, roll કે mobileથી સક્રિય વાચક શોધો. **Add another book** થી એકથી વધુ પુસ્તકો ઉમેરો. પુસ્તકનું નામ જરૂરી છે. Book Number કે પુસ્તકોની સંખ્યાની મર્યાદા નથી. દરેક નોંધનું આંતરિક ID અલગ છે. એકસરખાં નામ હોય તો વાચક, સમય અને due date પણ તપાસો. **Returns → Confirm return** વાસ્તવિક પરત સમય નોંધે છે. તારીખ વગર વિલંબ ગણાતો નથી. તારીખની આખી મુદત ભારતના સમય પ્રમાણે માન્ય છે. પરત લીધા પછી વિલંબ વધતો નથી.

**વેચાણ** — ખરીદનારનું નામ, દસ અંકનો મોબાઇલ, પુસ્તક, નકલો, એક નકલનો ભાવ અને Cash / UPI પસંદ કરો. પૈસા મળ્યા પછી **Record sale** દબાવો. **History** માં Issues, Returns, Delayed કે Sales પસંદ કરીને તારીખ, વ્યક્તિ અથવા પુસ્તક શોધો. આ નોંધમાં ઑનલાઇન પેમેન્ટ કે દંડની પ્રક્રિયા નથી.

### Library code map

VS Codeમાં `Ctrl+P` દબાવી કોષ્ટકમાં આપેલી ફાઇલ અને લાઇન લખો. ફેરફારને કારણે લાઇન ખસે તો સાથે આપેલું function અથવા CSS class શોધો.

| શું બદલવું છે | ફાઇલ અને લાઇન | કોડમાં શું શોધવું |
| --- | --- | --- |
| Librarian login અને email | [LoginPage.tsx:23](src/pages/auth/LoginPage.tsx#L23) · [AuthContext.tsx:182](src/contexts/AuthContext.tsx#L182) | `libraryMode`, `signInWithIdentifier` અને `getDashboardPath` |
| Sidebar અને ફોનનું More | [DashboardLayout.tsx:146](src/components/dashboards/DashboardLayout.tsx#L146) · [DashboardLayout.tsx:160](src/components/dashboards/DashboardLayout.tsx#L160) | `libraryLinks`, `bottomNavPrimary` |
| HOD દ્વારા ખાતું | [LibraryStaff.tsx:10](src/pages/library/LibraryStaff.tsx#L10) · [index.ts:11](supabase/functions/create-librarian/index.ts#L11) · [202612310002_library.sql:94](supabase/migrations/202612310002_library.sql#L94) | `create-librarian` માં HOD તપાસો. Passwordને tableમાં ન લખવો. |
| Dashboard અને register | [LibraryPage.tsx:210](src/pages/library/LibraryPage.tsx#L210) · [LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | `Overview`, `LibraryPage` અને `tabs` |
| Reader, book title, due date | [LibraryPage.tsx:69](src/pages/library/LibraryPage.tsx#L69) · [202612310002_library.sql:191](supabase/migrations/202612310002_library.sql#L191) | `Issue`, `reader_id` અને `books` |
| પરત લેવું અને વિલંબ | [LibraryPage.tsx:119](src/pages/library/LibraryPage.tsx#L119) · [libraryDates.ts:11](src/lib/libraryDates.ts#L11) · [202612310002_library.sql:203](supabase/migrations/202612310002_library.sql#L203) | `giveBack`, `lateDays`, `returned_at` |
| વેચાણ અને ભાવ | [LibraryPage.tsx:150](src/pages/library/LibraryPage.tsx#L150) · [libraryDates.ts:16](src/lib/libraryDates.ts#L16) · [202612310002_library.sql:21](supabase/migrations/202612310002_library.sql#L21) | `Sell`, `saleTotal` અને databaseનું `total` |
| શોધ અને history | [LibraryPage.tsx:181](src/pages/library/LibraryPage.tsx#L181) · [library.ts:24](src/lib/library.ts#L24) | `History`, `useDesk` અને `desk` |
| મારા પુસ્તકો | [LibraryPage.tsx:51](src/pages/library/LibraryPage.tsx#L51) · [RoleDashboards.tsx:312](src/pages/dashboards/RoleDashboards.tsx#L312) · [RoleDashboards.tsx:474](src/pages/dashboards/RoleDashboards.tsx#L474) · [202612310002_library.sql:127](supabase/migrations/202612310002_library.sql#L127) | `MyBooks` અને `auth.uid()` |
| જાહેર કર્મચારી પસંદગી | [HodCmsPage.tsx:406](src/pages/hod/HodCmsPage.tsx#L406) · [LibraryStaff.tsx:144](src/pages/library/LibraryStaff.tsx#L144) · [LibraryStaff.tsx:107](src/pages/library/LibraryStaff.tsx#L107) | `visibility`, `display_order` અને `is_visible` |
| Website-only અને Librarian profile | [LibraryStaff.tsx:45](src/pages/library/LibraryStaff.tsx#L45) · [LibraryStaff.tsx:99](src/pages/library/LibraryStaff.tsx#L99) | `save_manual`, `remove_manual`, `save_profile` |
| જાહેર માહિતીના fields | [202612310002_library.sql:82](supabase/migrations/202612310002_library.sql#L82) · [library.ts:39](src/lib/library.ts#L39) · [HomePage.tsx:49](src/pages/public/HomePage.tsx#L49) · [PublicFacultyPage.tsx:12](src/pages/public/PublicFacultyPage.tsx#L12) | નામ, હોદ્દો, લાયકાત, વિભાગ, ફોટો અને ક્રમ. Login, email કે mobile ન ઉમેરવાં. |
| Field label અને ભૂલ | [library.css:1](src/library.css#L1) · [ActionForm.tsx:23](src/components/ActionForm.tsx#L23) · [ActionForm.tsx:109](src/components/ActionForm.tsx#L109) | Fieldનું નામ `label`માં રાખો. Formમાં Save/Next પાસે `ActionFeedback` રાખો. |
| Phone layout અને motion | [library.css:29](src/library.css#L29) · [library.css:52](src/library.css#L52) | ફોનમાં grid એક column થાય છે. Motion ઘટાડવાનો device વિકલ્પ માન્ય છે. |

### Library backend setup

આ સુધારો પહેલેથી ચાલતા BMS Supabase project માટે છે. ખાલી databaseમાં બાકીની કોલેજ સિસ્ટમ આપમેળે ઊભી થતી નથી. મૂળ BMS projectની નકલમાં નીચેનો ક્રમ અજમાવો. આ પેકેજમાં આપેલો frontend publishable key projectના વહીવટનો અધિકાર આપતો નથી.

1. Project owner પહેલાં backup લે. `profiles.id`, `students.user_id`, `faculty.user_id` અને `auth.users.id` વચ્ચે UUID mapping, હાલના role enum, `cms_public_faculty`, `storage.objects` અને સક્રિય HODની ખાતરી કરે. નવા role માટે હાલની Auth triggers, profile RLS અને બીજા modulesની અધિકાર નીતિઓ તપાસે. દરેક વ્યક્તિ ફક્ત પોતાનું અનુમતિ ધરાવતું profile જ બદલી શકે તે ચકાસે.
2. SQL Editorમાં [supabase/migrations/202612310001_librarian_role.sql](supabase/migrations/202612310001_librarian_role.sql) એકલી ચલાવી commit પૂરો થવા દો. પછી અલગ runમાં [supabase/migrations/202612310002_library.sql](supabase/migrations/202612310002_library.sql) ચલાવો. તેમાં library tables, private views, RPC, visibility અને photo upload policy છે. જૂની manual staff entries દેખાતી રહે છે. નવા linked accounts છુપાયેલા શરૂ થાય છે.
3. `faculty-photos` અને `cms-media` buckets તથા HODની upload permission તપાસો. Profile માટે JPG, PNG અથવા WebP અપલોડ કરો. જાહેર દેખાવ છુપાવવાથી પહેલેથી અપલોડ કરેલી public photoની URL દૂર થતી નથી.
4. અધિકૃત Supabase CLI sessionમાં `bms` ફોલ્ડરથી નીચેનો આદેશ ચલાવો. `YOUR_PROJECT_REF` યોગ્ય projectના referenceથી બદલો. [Edge Function](supabase/functions/create-librarian/index.ts) ને server પર `SUPABASE_URL` અને `SUPABASE_SERVICE_ROLE_KEY` જોઈએ છે. Server key frontend, GitHub કે `VITE_` variableમાં ક્યારેય ન મૂકવી. Function callerનું token અને HOD profile બંને તપાસે છે.

```sh
supabase functions deploy create-librarian --project-ref YOUR_PROJECT_REF
```

5. Stagingમાં sample HOD, active Student અને Faculty હોય ત્યારે [library_smoke.sql](supabase/tests/library_smoke.sql) ચલાવો. તે નમૂનાની entries transactionમાં બનાવે છે અને અંતે rollback કરે છે. Error મળે તો transaction rollback કરીને કારણ સુધારો. આ ચકાસણી પછી સાચા browser sessionsમાં HODથી એક ટેસ્ટ Librarian બનાવી login, ફોટા, privacy અને સંપૂર્ણ workflow ફરી તપાસો. Authorized test projectમાં જ ચલાવો.
6. `npm run build` પાસ થયા પછી hosting માટે `dist` વાપરો. `/library` જેવા private URL sitemapમાં ઉમેરવાના નથી. જૂના setupમાં `bms_public_staff` મળતું ન હોય તો public pages જૂની manual યાદી વાંચે છે. Library desk માટે બંને migrations જરૂરી છે.

**સ્થાનિક ચકાસણી** — `node --experimental-strip-types --test scripts/*.test.mjs` અને `deno check --no-config --no-lock supabase/functions/create-librarian/index.ts`. Node tests નમૂનાની server responses વાપરે છે. SQL અને login stagingમાં અલગથી ચકાસવાનાં છે.

## Navigation and forms

**નવું UI ચકાસવા** — ZIPના બહારના ફોલ્ડરનું `index.html` ખોલો. ઉપરના sample menuમાં HOD, Librarian, Faculty, Student અને Register છે. કાલ્પનિક માહિતીથી ફોર્મ અજમાવો. નમૂનામાં server પર Save થતું નથી. Library અને CMSના નમૂનાના ફેરફારો reload થાય ત્યાં સુધી રહેશે. મુખ્ય projectમાં આ sample menu નથી.

| ફેરફાર | ફાઇલ | શું શોધવું |
| --- | --- | --- |
| Dashboard અને દરેક ખાનગી પાનાંનું એક જ navigation | [ProtectedRoute.tsx](src/components/auth/ProtectedRoute.tsx) | `<DashboardLayout>` ફક્ત role અને student status ચકાસ્યા પછી આવે છે. નવા featureમાં બીજી વાર layout ઉમેરશો નહીં. |
| Sidebar, current link અને મોબાઇલનું More | [DashboardLayout.tsx](src/components/dashboards/DashboardLayout.tsx) | `isActive`, `primaryMatch`, `bottomNavPrimary` અને `portal-sheet`. 1024pxથી નાની પહોળાઈએ bottom navigation છે. |
| પાનાં વચ્ચેનું અંતર, શીર્ષક, form, phone view | [reading.css](src/reading.css) | `.public-reading`, `.flow-block`, `.portal-main`, `.portal-rail`, `.record-line` અને `.action-feedback`. [main.tsx](src/main.tsx)માં આ ફાઇલ `index.css` પછી લોડ થાય છે. |
| ખાલી અથવા ખોટાં fields | [ActionForm.tsx](src/components/ActionForm.tsx) | `fieldIssue` field તપાસે છે. `ActionForm` submit સંભાળે છે. `ActionFeedback` સંદેશ બતાવે છે. `Go to field` પહેલી ભૂલ પર લઈ જાય છે. |
| એક જ પાના પર અનેક forms | [HodAcademicsPage.tsx](src/pages/hod/HodAcademicsPage.tsx) | `useActionFeedback` દરેક actionને જુદી ઓળખ આપે છે. ઉદાહરણ તરીકે `report('course', ...)` તથા `feedback('course')` એક જ ફોર્મ માટે છે. |
| Student formમાં Next / Submit | [StudentRegisterPage.tsx](src/pages/public/StudentRegisterPage.tsx) | `key={form.step}`, `validateAndNext` અને `handleSubmitRegistration`. બંને બટનની ઉપર `<ActionFeedback message={error} />` છે. |

**નવું form બનાવતી વખતે** inputને label, `required` અને યોગ્ય `type` આપો. `<ActionForm>`માં `onSubmit` જોડો. તેના Save બટન નજીક `<ActionFeedback>` રાખો. એક જ પાનામાં બે forms હોય તો એકમાં ભૂલ થયા પછી બીજા form પાસે કોઈ સંદેશ દેખાવો ન જોઈએ. ટેસ્ટમાં ખાલી field, ખોટું email, ખોટો mobile, server error, keyboard Enter અને phoneના Moreમાંથી navigation અજમાવો.

## Find the code

**READMEને સરળતાથી વાંચવા** — VS Codeમાં આ ફાઇલ ખોલી `Ctrl+Shift+V` દબાવો. Previewમાં links અને કોષ્ટકો દેખાશે. સીધું component શોધવા ઉપરની URL યાદી ખોલો. Desktop પર `Ctrl+P` પછી `HomePage.tsx:356` લખવાથી bannerનો timer ખૂલશે.

**પહેલી વાર ચલાવવા** — `package.json`વાળા ફોલ્ડરમાં terminal ખોલો. જરૂરી `.env.local` સેટિંગ [Developer setup](#developer-setup)માં છે. પહેલી વાર `npm ci` ચલાવો, પછી `npm run dev`. Dev server ચાલુ રાખીને source fileમાં ફેરફાર કરો અને `Ctrl+S` દબાવો. ફોનના preview માટે browserના developer toolsમાં device toolbar ચાલુ કરો. અંતે `npm run build` ચલાવો. Local portal પણ ગોઠવેલા Supabase પ્રોજેક્ટને જ વાપરે છે. Student અથવા attendanceનાં પરીક્ષણ માટે staging અને test data વાપરો.

1. **Local project** — VS Codeમાં `Ctrl+P`થી ફાઇલ ખોલો. ફાઇલ ખુલેલી હોય તો `Ctrl+G` દબાવી લાઇન નંબર લખો. Mac પર ફાઇલ શોધવા `Cmd+P` વાપરો. એક જ ફાઇલમાં શોધવા `Ctrl+F` અને આખા પ્રોજેક્ટમાં શોધવા `Ctrl+Shift+F` વાપરો.
2. **લાઇન બદલાઈ ગઈ હોય તો** — આ નંબરો ZIPમાં આપેલી UI આવૃત્તિ માટે છે. આ ZIPનો આધાર GitHub પરનો 04f24c0 છે. આ READMEની ફાઇલ લિંક્સ projectની અંદરની છે. VS Codeમાં ચોક્કસ લાઇન પર જવા માટે નામ સાથે લાઇન નંબર લખો. કોડ બદલાય પછી component કે functionનું નામ શોધો.
3. **કેવી રીતે વાંચવું** — `src/`માં React કોડ, `public/`માં સ્થિર ફાઇલો. `@/pages/...` એટલે `src/pages/...`, જુઓ [vite.config.ts:8–13](vite.config.ts#L8-L13). `.tsx`માં દેખાતું લખાણ અને તેના બટનની ક્રિયા હોઈ શકે. `.ts`માં સામાન્ય functions અને data types છે. `.css`માં દેખાવના નિયમ છે. `dist/` અને `node_modules/`માં ફેરફાર કરશો નહીં.
4. **Save ક્યાં થાય છે?** સ્ક્રીનના `onClick` કે `onSubmit`થી શરૂ કરો. તેનું function શોધો. `.from('students').update(...)` જેવી પંક્તિ ટેબલમાં લખે છે, `.rpc(...)` ડેટાબેઝનું function અને `.functions.invoke(...)` Supabaseનું Edge Function બોલાવે છે. જો જવાબમાં સફળતા મળે તો યાદી ફરી લોડ કરતો કોડ પણ જુઓ.
5. **ફેરફાર જોઈ શકાતો નથી?** `npm run dev` પછી ટર્મિનલે બતાવેલું સરનામું ખોલો. ZIPના મુખ્ય ફોલ્ડરમાં રહેલું `index.html` ઑફલાઇન sample છે. React કોડ બદલવાથી તે ડેમો કે live website આપમેળે બદલાતાં નથી. [Setup અને build](#developer-setup).

## Copy and edit

નીચેનાં ઉદાહરણો તમારા માટે છે. મૂળ પ્રોજેક્ટમાં આ ફેરફારો કરેલા નથી. દરેક ઉદાહરણ આ ZIPની લાઇનથી શરૂ થાય છે. પહેલા ફેરફાર પછી લાઇન નંબર ખસી શકે છે. તેથી પછીના ઉદાહરણ માટે જૂની પંક્તિ શોધજો. લાલ રંગની જૂની લાઇન કાઢી લીલા રંગનું લખાણ મૂકો. `+` અને `-` ચિહ્નો કોડમાં ન મૂકશો.

### Roll number search

**કામ** — HOD → Studentsમાં નામ, ID, enrollment અને mobile સાથે Roll Numberથી પણ શોધવું. `filtered`ની અંદર [HodStudentsPage.tsx:120–135](src/pages/hod/HodStudentsPage.tsx#L120-L135) જુઓ. `q` lowercase છે અને `roll_number` ખાલી હોઈ શકે છે. નીચેની ત્રણ પંક્તિથી મૂળ **131–132** બદલો.

[HodStudentsPage.tsx:131–132](src/pages/hod/HodStudentsPage.tsx#L131-L132)

```diff
 (s.enrollment_number || '').toLowerCase().includes(q) ||
+(s.roll_number || '').toLowerCase().includes(q) ||
 s.mobile_number.includes(q)
```

એ જ ફાઇલની [HodStudentsPage.tsx:444](src/pages/hod/HodStudentsPage.tsx#L444) માં search boxનું લખાણ બદલો. પહેલી લાઇન ઉમેર્યા પછી `Find by ID, name` શોધશો.

[HodStudentsPage.tsx:444](src/pages/hod/HodStudentsPage.tsx#L444)

```diff
-<span>Find by ID, name, enrollment or mobile</span>
+<span>Find by ID, name, enrollment, roll or mobile</span>
```

**ચકાસો** — test dataમાં ફક્ત Roll Numberમાં આવતો `BR-042`, નાની લિપિમાં `br-042` અને ખાલી Roll Numberવાળો રેકોર્ડ અજમાવો. જૂની mobile search અને semester filter પણ ચલાવો. આ ફેરફાર પહેલેથી લોડ થયેલા રેકોર્ડમાં શોધે છે. તેના માટે નવું database column બનાવવાનું નથી.

### Home notice count

**કામ** — ફક્ત હોમપેજ પર ચારની જગ્યાએ છ જાહેર notices બતાવવી. [HomePage.tsx:43–48](src/pages/public/HomePage.tsx#L43-L48) માં `.eq('audience', 'Public Website')`ની નીચેની **લાઇન 48** બદલો.

[HomePage.tsx:48](src/pages/public/HomePage.tsx#L48)

```diff
-.limit(4),
+.limit(6),
```

**ચકાસો** — છથી વધુ જાહેર notices હોય ત્યારે સૌથી નવી છ દેખાય. [HomePage.tsx:49](src/pages/public/HomePage.tsx#L49) અને [HomePage.tsx:54](src/pages/public/HomePage.tsx#L54) પર અનુક્રમે `publicStaff(4)` અને `.limit(4)` છે. તે Faculty & Staff અને Gallery માટે છે. બધાં પર એકસાથે Replace કરશો નહીં. `/notices`ની પોતાની અલગ query છે.

### Banner timing

**કામ** — આપમેળે સ્લાઇડ બદલવાનો સમય 8 સેકન્ડથી 5 સેકન્ડ કરવો. [HomePage.tsx:354–358](src/pages/public/HomePage.tsx#L354-L358) માં **લાઇન 365** પર `8000`ને `5000` કરો.

[HomePage.tsx:356](src/pages/public/HomePage.tsx#L356)

```diff
-const timer=setInterval(()=>setIndex(i=>(i+1)%total),8000)
+const timer=setInterval(()=>setIndex(i=>(i+1)%total),5000)
```

**ચકાસો** — બે કે વધુ slides સાથે Next, Previous, Pause અને Play તપાસો. એક slide હોય કે બ્રાઉઝરમાં reduced motion ચાલુ હોય ત્યારે શરૂઆતમાં slide જાતે બદલાશે નહીં. ફોટા માટે [HomePage.tsx:378–386](src/pages/public/HomePage.tsx#L378-L386) જુઓ.

### Mobile heading

**કામ** — ફોન પર હોમપેજનું મુખ્ય શીર્ષક થોડું નાનું કરવું. [index.css:156–167](src/index.css#L156-L167) માં **લાઇન 166** બદલો.

[index.css:166](src/index.css#L166)

```diff
-.b-home h1{font-size:clamp(39px,11.6vw,54px);margin:14px 0}
+.b-home h1{font-size:clamp(34px,10vw,48px);margin:14px 0}
```

**ચકાસો** — 360, 390, 700 અને 1024 px પહોળાઈએ જુઓ. `clamp`માં પહેલું મૂલ્ય ઓછામાં ઓછું કદ, બીજું સ્ક્રીન પ્રમાણેનું કદ અને ત્રીજું સૌથી મોટું કદ છે. CMSવાળા title માટે [index.css:87](src/index.css#L87) ની `.b-home h1.custom` વધુ ચોક્કસ selector છે. તેનો દેખાવ અલગથી તપાસો.

### Dashboard labels

**કામ** — HODના Students મેનુમાં “Student List” લખવું. [DashboardLayout.tsx:96](src/components/dashboards/DashboardLayout.tsx#L96) અને [DashboardLayout.tsx:164](src/components/dashboards/DashboardLayout.tsx#L164) પર `label` બદલો. **બંને**ની `to` અને `icon` યથાવત્ રાખો.

[DashboardLayout.tsx:96](src/components/dashboards/DashboardLayout.tsx#L96)

```diff
-{ label: 'Students', to: '/hod/students', icon: <GraduationCap className="h-4 w-4" /> },
+{ label: 'Student List', to: '/hod/students', icon: <GraduationCap className="h-4 w-4" /> },
```

[DashboardLayout.tsx:164](src/components/dashboards/DashboardLayout.tsx#L164)

```diff
-{ label: 'Students', to: '/hod/students', icon: <GraduationCap className="h-5 w-5" /> },
+{ label: 'Student List', to: '/hod/students', icon: <GraduationCap className="h-5 w-5" /> },
```

**ચકાસો** — desktop sidebar, mobile bottom bar અને Moreમાં નવું નામ દેખાય. તેની બાજુની `Approvals` કડી હજી `?status=pending` સાથે જ ખૂલવી જોઈએ. Dashboardના “Active Students” cardનું લખાણ અલગ છે, જુઓ [RoleDashboards.tsx:110](src/pages/dashboards/RoleDashboards.tsx#L110).

### Registration photo size

**કામ** — ઉદાહરણ તરીકે વિદ્યાર્થીના મૂળ ફોટાની મહત્તમ સાઇઝ 2 MBથી 1 MB કરવી હોય તો નીચેની ત્રણ જગ્યાએ સાથે ફેરફાર કરો. ફાઇલ `src/pages/public/StudentRegisterPage.tsx` છે.

[StudentRegisterPage.tsx:98](src/pages/public/StudentRegisterPage.tsx#L98)

```diff
-const MAX_PHOTO_BYTES = 2 * 1024 * 1024
+const MAX_PHOTO_BYTES = 1 * 1024 * 1024
```

[StudentRegisterPage.tsx:269](src/pages/public/StudentRegisterPage.tsx#L269)

```diff
-setError('Profile photo must be 2 MB or smaller.')
+setError('Profile photo must be 1 MB or smaller.')
```

[StudentRegisterPage.tsx:685](src/pages/public/StudentRegisterPage.tsx#L685)

```diff
-09. Profile Photo (optional) (JPG, JPEG, PNG, WebP · Max 2 MB)
+09. Profile Photo (optional) (JPG, JPEG, PNG, WebP · Max 1 MB)
```

**ચકાસો** — `MAX_PHOTO_BYTES` ([StudentRegisterPage.tsx:98](src/pages/public/StudentRegisterPage.tsx#L98)), error ([StudentRegisterPage.tsx:269](src/pages/public/StudentRegisterPage.tsx#L269)) અને label ([StudentRegisterPage.tsx:685](src/pages/public/StudentRegisterPage.tsx#L685)) એકસરખી મર્યાદા જણાવે. 1,048,576 bytesનો માન્ય ફોટો સ્વીકારાય અને એક byte મોટો ફોટો crop પહેલાં અટકે. ખાલી ફોટો હજી માન્ય છે. Crop પછી JPEG ફરી બને છે. Storageની વાસ્તવિક મર્યાદા backend ટીમ સાથે ચકાસો.

## Site map

આ માર્ગદર્શિકા [GitHub commit 04f24c0](https://github.com/rushilprj/bms-smart-campus/commit/04f24c0c3f2114eae42e9913c6c7608f95f11419) પર આધારિત છે. આ વર્ઝનમાં 39 નામવાળાં પાનાં છે. જાહેર સાઇટનાં 13 સરનામાં [sitemap.xml](public/sitemap.xml)માં છે. પાસવર્ડ ફરી સેટ કરવાનું 1 પાનું અને લૉગિન પછીનાં 25 પાનાં અલગ છે.

**URLથી code શોધો.** `App.tsx`ની કડી route અને તેની role check ખોલે છે. પૂરા pathની કડી પાનાનું function ખોલે છે. એક ફાઇલમાં અનેક screens હોય ત્યારે componentનું નામ શોધો.

### Public and account routes

| URL | Route | Component | Source file અને શરૂઆતની લાઇન | Access |
| --- | --- | --- | --- | --- |
| `/` | [App.tsx:49](src/App.tsx#L49) | `HomePage` | [src/pages/public/HomePage.tsx:28](src/pages/public/HomePage.tsx#L28) | Public |
| `/about` | [App.tsx:50](src/App.tsx#L50) | `AboutPage` | [src/pages/public/PublicInfoPages.tsx:9](src/pages/public/PublicInfoPages.tsx#L9) | Public |
| `/academics` | [App.tsx:51](src/App.tsx#L51) | `AcademicsPage` | [src/pages/public/PublicInfoPages.tsx:52](src/pages/public/PublicInfoPages.tsx#L52) | Public |
| `/faculty-profiles` | [App.tsx:52](src/App.tsx#L52) | `PublicFacultyPage` | [src/pages/public/PublicFacultyPage.tsx:7](src/pages/public/PublicFacultyPage.tsx#L7) | Public |
| `/campus` | [App.tsx:53](src/App.tsx#L53) | `CampusPage` | [src/pages/public/PublicInfoPages.tsx:96](src/pages/public/PublicInfoPages.tsx#L96) | Public |
| `/notices` | [App.tsx:54](src/App.tsx#L54) | `PublicNoticesPage` | [src/pages/public/PublicNoticesPage.tsx:12](src/pages/public/PublicNoticesPage.tsx#L12) | Public |
| `/gallery` | [App.tsx:55](src/App.tsx#L55) | `PublicGalleryPage` | [src/pages/public/PublicGalleryPage.tsx:11](src/pages/public/PublicGalleryPage.tsx#L11) | Public |
| `/contact` | [App.tsx:56](src/App.tsx#L56) | `ContactPage` | [src/pages/public/PublicInfoPages.tsx:126](src/pages/public/PublicInfoPages.tsx#L126) | Public |
| `/login/faculty` | [App.tsx:59–66](src/App.tsx#L59-L66) | `LoginPage` | [src/pages/auth/LoginPage.tsx:13](src/pages/auth/LoginPage.tsx#L13) | Login |
| `/login/student` | [App.tsx:67–74](src/App.tsx#L67-L74) | `LoginPage` | [src/pages/auth/LoginPage.tsx:13](src/pages/auth/LoginPage.tsx#L13) | Login |
| `/forgot-password` | [App.tsx:75](src/App.tsx#L75) | `ForgotPasswordPage` | [src/pages/auth/ForgotPasswordPage.tsx:9](src/pages/auth/ForgotPasswordPage.tsx#L9) | Public |
| `/reset-password` | [App.tsx:76](src/App.tsx#L76) | `ResetPasswordPage` | [src/pages/auth/ResetPasswordPage.tsx:9](src/pages/auth/ResetPasswordPage.tsx#L9) | Recovery |
| `/register` | [App.tsx:78](src/App.tsx#L78) | `StudentRegisterPage` | [src/pages/public/StudentRegisterPage.tsx:113](src/pages/public/StudentRegisterPage.tsx#L113) | Public |
| `/registration-status` | [App.tsx:79](src/App.tsx#L79) | `RegistrationStatusPage` | [src/pages/public/RegistrationStatusPage.tsx:63](src/pages/public/RegistrationStatusPage.tsx#L63) | Public |

### Portal routes

| URL | Route | Component | Source file અને શરૂઆતની લાઇન | Access |
| --- | --- | --- | --- | --- |
| `/hod` | [App.tsx:82–89](src/App.tsx#L82-L89) | `HodDashboard` | [src/pages/dashboards/RoleDashboards.tsx:43](src/pages/dashboards/RoleDashboards.tsx#L43) | HOD |
| `/hod/students` | [App.tsx:90–97](src/App.tsx#L90-L97) | `HodStudentsPage` | [src/pages/hod/HodStudentsPage.tsx:55](src/pages/hod/HodStudentsPage.tsx#L55) | HOD |
| `/hod/cms` | [App.tsx:98–105](src/App.tsx#L98-L105) | `HodCmsPage` | [src/pages/hod/HodCmsPage.tsx:17](src/pages/hod/HodCmsPage.tsx#L17) | HOD |
| `/hod/faculty` | [App.tsx:106–113](src/App.tsx#L106-L113) | `HodFacultyPage` | [src/pages/hod/HodFacultyPage.tsx:31](src/pages/hod/HodFacultyPage.tsx#L31) | HOD |
| `/hod/academics` | [App.tsx:114–121](src/App.tsx#L114-L121) | `HodAcademicsPage` | [src/pages/hod/HodAcademicsPage.tsx:12](src/pages/hod/HodAcademicsPage.tsx#L12) | HOD |
| `/hod/logs` | [App.tsx:122–129](src/App.tsx#L122-L129) | `HodActivityLogsPage` | [src/pages/hod/HodActivityLogsPage.tsx:9](src/pages/hod/HodActivityLogsPage.tsx#L9) | HOD |
| `/faculty` | [App.tsx:130–137](src/App.tsx#L130-L137) | `FacultyDashboard` | [src/pages/dashboards/RoleDashboards.tsx:151](src/pages/dashboards/RoleDashboards.tsx#L151) | Faculty |
| `/faculty/profile` | [App.tsx:138–145](src/App.tsx#L138-L145) | `FacultyProfilePage` | [src/pages/faculty/FacultyProfilePage.tsx:9](src/pages/faculty/FacultyProfilePage.tsx#L9) | Faculty |
| `/student` | [App.tsx:146–153](src/App.tsx#L146-L153) | `StudentDashboard` | [src/pages/dashboards/RoleDashboards.tsx:325](src/pages/dashboards/RoleDashboards.tsx#L325) | Student |
| `/student/profile` | [App.tsx:154–161](src/App.tsx#L154-L161) | `StudentProfilePage` | [src/pages/student/StudentProfilePage.tsx:8](src/pages/student/StudentProfilePage.tsx#L8) | Student |
| `/timetable/manage` | [App.tsx:164–171](src/App.tsx#L164-L171) | `TimetableManagePage` | [src/pages/timetable/TimetableManagePage.tsx:24](src/pages/timetable/TimetableManagePage.tsx#L24) | HOD · Semester Teacher¹ |
| `/timetable` | [App.tsx:172–179](src/App.tsx#L172-L179) | `TimetableViewPage` | [src/pages/timetable/TimetableViewPage.tsx:28](src/pages/timetable/TimetableViewPage.tsx#L28) | HOD · Faculty · Student |
| `/attendance/mark` | [App.tsx:180–187](src/App.tsx#L180-L187) | `AttendanceMarkPage` | [src/pages/attendance/AttendanceMarkPage.tsx:24](src/pages/attendance/AttendanceMarkPage.tsx#L24) | HOD · Semester Teacher¹ |
| `/attendance/my` | [App.tsx:188–195](src/App.tsx#L188-L195) | `StudentAttendancePage` | [src/pages/attendance/StudentAttendancePage.tsx:18](src/pages/attendance/StudentAttendancePage.tsx#L18) | Student |
| `/leave` | [App.tsx:196–203](src/App.tsx#L196-L203) | `LeaveManagementPage` | [src/pages/leave/LeaveManagementPage.tsx:30](src/pages/leave/LeaveManagementPage.tsx#L30) | HOD · Faculty · Student |
| `/portal/notices` | [App.tsx:204–211](src/App.tsx#L204-L211) | `NoticesPortalPage` | [src/pages/portal/NoticesPortalPage.tsx:39](src/pages/portal/NoticesPortalPage.tsx#L39) | HOD · Faculty · Student |
| `/portal/calendar` | [App.tsx:212–219](src/App.tsx#L212-L219) | `AcademicCalendarPage` | [src/pages/portal/AcademicCalendarPage.tsx:11](src/pages/portal/AcademicCalendarPage.tsx#L11) | HOD · Faculty · Student |
| `/portal/complaints` | [App.tsx:220–227](src/App.tsx#L220-L227) | `ComplaintsPage` | [src/pages/portal/ComplaintsPage.tsx:15](src/pages/portal/ComplaintsPage.tsx#L15) | HOD · Faculty · Student |
| `/library` | [App.tsx:229](src/App.tsx#L229) | `LibraryPage` | [src/pages/library/LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | HOD · Librarian |
| `/library/issue` | [App.tsx:234](src/App.tsx#L234) | `LibraryPage` | [src/pages/library/LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | HOD · Librarian |
| `/library/return` | [App.tsx:239](src/App.tsx#L239) | `LibraryPage` | [src/pages/library/LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | HOD · Librarian |
| `/library/sales` | [App.tsx:244](src/App.tsx#L244) | `LibraryPage` | [src/pages/library/LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | HOD · Librarian |
| `/library/history` | [App.tsx:249](src/App.tsx#L249) | `LibraryPage` | [src/pages/library/LibraryPage.tsx:232](src/pages/library/LibraryPage.tsx#L232) | HOD · Librarian |
| `/hod/librarians` | [App.tsx:254](src/App.tsx#L254) | `LibrarianAccounts` | [src/pages/library/LibraryStaff.tsx:10](src/pages/library/LibraryStaff.tsx#L10) | HOD |
| `/library/profile` | [App.tsx:259](src/App.tsx#L259) | `LibraryProfile` | [src/pages/library/LibraryStaff.tsx:99](src/pages/library/LibraryStaff.tsx#L99) | Librarian |

¹ `App.tsx`માં HOD અને Faculty છે. પાનું ખૂલ્યા પછી Faculty માટે [AttendanceMarkPage.tsx:163–177](src/pages/attendance/AttendanceMarkPage.tsx#L163-L177) અને [TimetableManagePage.tsx:207–220](src/pages/timetable/TimetableManagePage.tsx#L207-L220) semesterની ફાળવણી પણ તપાસે છે.

**Login** લખેલાં પાનાં પર પહેલેથી session હોય તો `PublicOnlyRoute` dashboard પર મોકલે છે. **ઈમેલથી પાસવર્ડ બદલવા માટે** `/reset-password` વપરાય છે. તેમાં `noindex` છે. રીસેટ લિંક, કોઈ વ્યક્તિની વિગતો, ફિલ્ટર કે આલ્બમના અલગ query parameters sitemapમાં મૂકવા નહીં.

### Sitemap ક્યારે બદલવું?

નવો ફોટો, વિદ્યાર્થી, શિક્ષક, નોટિસ કે આલ્બમ ઉમેરો ત્યારે sitemap બદલવાની જરૂર નથી. નવું જાહેર પાનું બને, હટે કે તેનું સરનામું બદલાય ત્યારે જ તેની એન્ટ્રી તપાસો.

1. [App.tsx](src/App.tsx)માં તે સરનામું છે અને લૉગિન વગર સાચું પાનું ખૂલે છે તેની ખાતરી કરો. અજાણ્યું સરનામું હોમપેજ પર જાય છે, એટલે ફક્ત પાનું ખૂલવું પૂરતું નથી.
2. [public/sitemap.xml](public/sitemap.xml)માં એક જ સંપૂર્ણ URL રાખો. દાખલા તરીકે Contact માટે `https://bm-shah-ziliya.pages.dev/contact` છે. જૂનું સરનામું બદલાયું હોય તો તેની જૂની એન્ટ્રી પણ સુધારો.
3. [robots.txt](public/robots.txt) અને [Cloudflare headers](public/_headers) તપાસો. `/faculty-profiles` જાહેર છે, જ્યારે `/faculty` શિક્ષકનું ખાનગી ડેશબોર્ડ છે. પ્રવેશના નિયમો [ProtectedRoute](src/components/auth/ProtectedRoute.tsx) તથા backendમાં પણ તપાસો.
4. ડોમેન બદલાય તો sitemap, robots, [index.html](index.html), [PageMeta.tsx](src/components/seo/PageMeta.tsx), આ માર્ગદર્શિકાની લિંક્સ તથા Supabaseના recovery redirectને સાથે સુધારો.
5. પ્રકાશન પછી `/sitemap.xml`માં XML અને `/robots.txt`માં લખાણ દેખાય તે ચકાસો. બંને જગ્યાએ હોમપેજ દેખાય તો પ્રકાશિત ફાઇલો અને routing તપાસો.

## Public website

| કયું કામ | કોડ ખોલો | શું શોધવું અને શું જોડાયેલું છે |
| --- | --- | --- |
| વેબસાઇટ શરૂ થતી વખતે લખાણ, blank screen | [index.html:85–102](index.html#L85-L102) · [main.tsx:7–18](src/main.tsx#L7-L18) | `root` અને `import('./App.tsx')`. લોડ થવામાં ભૂલ આવે તો `.catch`નું લખાણ. સૌથી પહેલાં યોગ્ય dev URL અને [Supabase config](#data-and-backend) જુઓ. |
| College name, header, logo | [PublicLayout.tsx:142–143](src/components/public/PublicLayout.tsx#L142-L143) · [PublicLayout.tsx:271–286](src/components/public/PublicLayout.tsx#L271-L286) · [LogoLoader.tsx:15–35](src/components/public/LogoLoader.tsx#L15-L35) · [index.html:10](index.html#L10) | [public/seal.webp](public/seal.webp) header, footer, loader અને faviconમાં છે. એકસરખું નામ રાખીને WebP બદલો. લોગોની પહોળાઈ [index.css:71–75](src/index.css#L71-L75). |
| મુખ્ય મેનુ અથવા submenu | [PublicLayout.tsx:31–72](src/components/public/PublicLayout.tsx#L31-L72) · [PublicLayout.tsx:145–188](src/components/public/PublicLayout.tsx#L145-L188) · [PublicLayout.tsx:234–266](src/components/public/PublicLayout.tsx#L234-L266) | `NAV_ITEMS`માંથી desktop અને mobile menu બને છે. `label` લખાણ છે, `to` destination છે. `#principal` જેવી કડી હોય તો પાનામાં એ જ `id` જોઈએ. |
| Login dropdown | [PublicLayout.tsx:190–232](src/components/public/PublicLayout.tsx#L190-L232) · [PublicLayout.tsx:303–312](src/components/public/PublicLayout.tsx#L303-L312) | Faculty અને Studentનાં labels તથા links. HOD અને Librarian બંને `/login/faculty` વાપરે છે. Footerમાં links અલગ છે. |
| હોમપેજના ભાગો | [HomePage.tsx:36–64](src/pages/public/HomePage.tsx#L36-L64) · [HomePage.tsx:70–121](src/pages/public/HomePage.tsx#L70-L121) · [HomePage.tsx:123–204](src/pages/public/HomePage.tsx#L123-L204) | `Promise.all` data લાવે છે. `Latest Notices`, Principalની ટૂંકી ઓળખ, B.R.S. અને Campus preview અહીં છે. |
| Hero અને Quick links | [HomePage.tsx:340–359](src/pages/public/HomePage.tsx#L340-L359) · [HomePage.tsx:361–395](src/pages/public/HomePage.tsx#L361-L395) · [HomePage.tsx:396–401](src/pages/public/HomePage.tsx#L396-L401) | `slides`માં મૂળ ફોટા, title, body, button, link. `custom`થી CMSની valuesને પ્રાથમિકતા મળે છે. `/gate.jpg` image error વખતે દેખાય છે. |
| About, Principal, Vision | [PublicInfoPages.tsx:21–48](src/pages/public/PublicInfoPages.tsx#L21-L48) · [HomePage.tsx:144–158](src/pages/public/HomePage.tsx#L144-L158) | `id="principal"`નો સંપૂર્ણ સંદેશ લાઇન 38 પર છે. Homepage પર લાઇનો 153–156નું લખાણ અલગ છે. |
| B.R.S. અને Campus | [PublicInfoPages.tsx:52–94](src/pages/public/PublicInfoPages.tsx#L52-L94) · [PublicInfoPages.tsx:96–124](src/pages/public/PublicInfoPages.tsx#L96-L124) · [HomePage.tsx:397](src/pages/public/HomePage.tsx#L397) | જાહેર વર્ષો અને Semester 1–8નું વર્ણન સ્થિર છે. નવા admissions માટે [course creation](#faculty-and-academics) પણ તપાસો. |
| Theme, font, buttons | [index.css:5–29](src/index.css#L5-L29) · [index.css:64–77](src/index.css#L64-L77) · [index.css:79–112](src/index.css#L79-L112) | `--primary`, `--pine`, `body`, `.brand`, `.hero`. Tailwind classમાં `#145A43` જેવી સીધી values પણ છે. રંગ બદલો ત્યારે બંને શોધો. |
| Tailwind class ભેગી કરવી | [utils.ts:1–6](src/lib/utils.ts#L1-L6) | `cn` વાપરતાં components માટે `clsx` અને `twMerge` અહીં મળે છે. સીધા `className`વાળા elementનો ફેરફાર તેની પોતાની ફાઇલમાં કરો. |
| Mobile અને dashboard CSS | [index.css:117–145](src/index.css#L117-L145) · [index.css:147–156](src/index.css#L147-L156) · [index.css:157–190](src/index.css#L157-L190) | `.b-login`, `.b-dash`, `.b-form` અને `@media`. 700px સુધીના નિયમ અને ઘટકમાં વપરાતાં `sm:`, `md:`, `lg:` બંને જુઓ. |
| SEO, tab title, domain | [index.html:10–43](index.html#L10-L43) · [index.html:45–74](index.html#L45-L74) · [PageMeta.tsx:4](src/components/seo/PageMeta.tsx#L4) · [PageMeta.tsx:43–63](src/components/seo/PageMeta.tsx#L43-L63) · [HomePage.tsx:70–74](src/pages/public/HomePage.tsx#L70-L74) | પ્રારંભિક title અને JSON-LD `index.html`માં છે. પાનું ખૂલ્યા પછી `PageMeta` title, description, canonical બદલે છે. [Sitemap](#site-map) પણ તપાસો. |

## Website CMS

મુખ્ય ફાઇલ `src/pages/hod/HodCmsPage.tsx` છે. [HodCmsPage.tsx:47–79](src/pages/hod/HodCmsPage.tsx#L47-L79) પર `loadAll` અને albumના ફોટા લોડ થાય છે. [HodCmsPage.tsx:267–272](src/pages/hod/HodCmsPage.tsx#L267-L272) પર tabs છે. નીચે દરેક rowમાં લખવાની અને વાંચવાની બંને જગ્યા છે.

| વિષય | HOD form અને save | જાહેર પાનું |
| --- | --- | --- |
| Banner | [HodCmsPage.tsx:320–404](src/pages/hod/HodCmsPage.tsx#L320-L404) · [HodCmsPage.tsx:81–131](src/pages/hod/HodCmsPage.tsx#L81-L131) | `handleAddBanner` → `cms_banners`. [HomePage.tsx:38–42](src/pages/public/HomePage.tsx#L38-L42) પર active rows અને order, [HomePage.tsx:378–386](src/pages/public/HomePage.tsx#L378-L386) પર 700px સુધી mobile image. |
| Faculty & Staff | [LibraryStaff.tsx:144](src/pages/library/LibraryStaff.tsx#L144) · [LibraryStaff.tsx:45](src/pages/library/LibraryStaff.tsx#L45) | [PublicFacultyPage.tsx:12](src/pages/public/PublicFacultyPage.tsx#L12) · [HomePage.tsx:49](src/pages/public/HomePage.tsx#L49) · [સંચાલન](#public-faculty) |
| Gallery album | [HodCmsPage.tsx:414–472](src/pages/hod/HodCmsPage.tsx#L414-L472) · [HodCmsPage.tsx:134–169](src/pages/hod/HodCmsPage.tsx#L134-L169) · [HodCmsPage.tsx:208–217](src/pages/hod/HodCmsPage.tsx#L208-L217) | `cms_gallery_albums` → [PublicGalleryPage.tsx:11–29](src/pages/public/PublicGalleryPage.tsx#L11-L29) · [HomePage.tsx:250–302](src/pages/public/HomePage.tsx#L250-L302). Albums ખાલી હોય તો [PublicGalleryPage.tsx:104–107](src/pages/public/PublicGalleryPage.tsx#L104-L107) નો `Campus archive` દેખાય છે. |
| Album photos | [HodCmsPage.tsx:474–508](src/pages/hod/HodCmsPage.tsx#L474-L508) · [HodCmsPage.tsx:171–206](src/pages/hod/HodCmsPage.tsx#L171-L206) · [HodCmsPage.tsx:219–227](src/pages/hod/HodCmsPage.tsx#L219-L227) | `cms_gallery_photos` → [PublicGalleryPage.tsx:31–50](src/pages/public/PublicGalleryPage.tsx#L31-L50) અને [PublicGalleryPage.tsx:144–164](src/pages/public/PublicGalleryPage.tsx#L144-L164). URLમાં `?album=`થી album પસંદ થાય છે. |
| Address, phone, email, map | [HodCmsPage.tsx:515–555](src/pages/hod/HodCmsPage.tsx#L515-L555) · [HodCmsPage.tsx:229–265](src/pages/hod/HodCmsPage.tsx#L229-L265) | `handleSaveContact`માં પ્રથમ વાર `insert` અને પછી `update` થાય છે. `cms_contact_info` → [PublicInfoPages.tsx:126–181](src/pages/public/PublicInfoPages.tsx#L126-L181). |

**નંબર બદલ્યો છતાં જૂનો નંબર દેખાય છે?** `contact?.phone` શોધો. Databaseની value હોય તો એ દેખાય છે. ખાલી હોય ત્યારે header [PublicLayout.tsx:115–126](src/components/public/PublicLayout.tsx#L115-L126), footer [PublicLayout.tsx:318–330](src/components/public/PublicLayout.tsx#L318-L330), home [HomePage.tsx:311–325](src/pages/public/HomePage.tsx#L311-L325) અને contact page [PublicInfoPages.tsx:154–165](src/pages/public/PublicInfoPages.tsx#L154-L165) પોતપોતાની fallback value બતાવે છે. નવું contact field ઉમેરો તો ઉપરના `insert` અને `update` બંનેમાં આપો.

## Login and dashboards

| કયું કામ | કોડ અને શોધવાનો શબ્દ |
| --- | --- |
| Login screen | [AuthLayout.tsx:12–52](src/components/auth/AuthLayout.tsx#L12-L52) અને [AuthLayout.tsx:53–89](src/components/auth/AuthLayout.tsx#L53-L89) માં બે પેનલ છે. [LoginPage.tsx:45–84](src/pages/auth/LoginPage.tsx#L45-L84) માં `mode` પ્રમાણે title, identifier label અને staff login વિકલ્પ, [LoginPage.tsx:90–173](src/pages/auth/LoginPage.tsx#L90-L173) માં password, submit અને બીજી login links છે. |
| Login logic | [LoginPage.tsx:27–42](src/pages/auth/LoginPage.tsx#L27-L42) `handleSubmit` → [AuthContext.tsx:170–229](src/contexts/AuthContext.tsx#L170-L229) `signInWithIdentifier` → `resolve_login_email` → `signInWithPassword`. Librarian માટે સીધો ઈમેલ વપરાય છે. Password ચકાસ્યા પછી ખાતાનો role પણ ચકાસાય છે. |
| Role, session અને redirect | [AuthContext.tsx:46–56](src/contexts/AuthContext.tsx#L46-L56) `getDashboardPath`, [AuthContext.tsx:75–136](src/contexts/AuthContext.tsx#L75-L136) `loadRoleData`, [AuthContext.tsx:138–168](src/contexts/AuthContext.tsx#L138-L168) session અને [AuthContext.tsx:231–255](src/contexts/AuthContext.tsx#L231-L255) sign out. [ProtectedRoute.tsx:15–47](src/components/auth/ProtectedRoute.tsx#L15-L47) role અને student status, [ProtectedRoute.tsx:49–61](src/components/auth/ProtectedRoute.tsx#L49-L61) logged-in userને redirect કરે છે. |
| Forgot અને reset | [ForgotPasswordPage.tsx:18–37](src/pages/auth/ForgotPasswordPage.tsx#L18-L37) `resetPasswordForEmail` અને `redirectTo`, [ResetPasswordPage.tsx:18–43](src/pages/auth/ResetPasswordPage.tsx#L18-L43) `updateUser`. HODના વિદ્યાર્થી અને faculty password actions જુદા છે. |
| Sidebar અને More | [DashboardLayout.tsx:94–109](src/components/dashboards/DashboardLayout.tsx#L94-L109) `hodAllLinks`, [DashboardLayout.tsx:111–133](src/components/dashboards/DashboardLayout.tsx#L111-L133) `facultyAllLinks`, [DashboardLayout.tsx:135–144](src/components/dashboards/DashboardLayout.tsx#L135-L144) `studentAllLinks`. Desktop [DashboardLayout.tsx:213–260](src/components/dashboards/DashboardLayout.tsx#L213-L260) અને More [DashboardLayout.tsx:334–378](src/components/dashboards/DashboardLayout.tsx#L334-L378) એ જ `sidebarLinks` વાંચે છે. |
| ફોનની મુખ્ય tabs | [DashboardLayout.tsx:159–180](src/components/dashboards/DashboardLayout.tsx#L159-L180) `bottomNavPrimary` અને [DashboardLayout.tsx:304–332](src/components/dashboards/DashboardLayout.tsx#L304-L332) render. `Approvals` એ Students પાનાની pending filter link છે. |
| HOD cards, ગણતરી | [RoleDashboards.tsx:56–103](src/pages/dashboards/RoleDashboards.tsx#L56-L103) પર `studentPages` અને `active`, `pending`ની ગણતરી. [RoleDashboards.tsx:108–145](src/pages/dashboards/RoleDashboards.tsx#L108-L145) પર labels અને links. [RoleDashboards.tsx:480–501](src/pages/dashboards/RoleDashboards.tsx#L480-L501) પર સૌ માટેનું `StatCard`. |
| Faculty dashboard | [RoleDashboards.tsx:163–239](src/pages/dashboards/RoleDashboards.tsx#L163-L239) data, [RoleDashboards.tsx:244–316](src/pages/dashboards/RoleDashboards.tsx#L244-L316) પર `Assigned Subjects` અને `My Recent Leaves`. |
| Student dashboard | [RoleDashboards.tsx:318–323](src/pages/dashboards/RoleDashboards.tsx#L318-L323) `ATT_BADGE`, [RoleDashboards.tsx:334–391](src/pages/dashboards/RoleDashboards.tsx#L334-L391) data અને [RoleDashboards.tsx:393–477](src/pages/dashboards/RoleDashboards.tsx#L393-L477) પર profile અને આજની હાજરી. |
| Timetable, calendar, noticesનાં સામાન્ય cards | [RoleDashboards.tsx:503–547](src/pages/dashboards/RoleDashboards.tsx#L503-L547) `TodayTimetableCard` અને [RoleDashboards.tsx:549–611](src/pages/dashboards/RoleDashboards.tsx#L549-L611) `CalendarAndNoticesCard`. Dashboardનાં notice limits [RoleDashboards.tsx:75](src/pages/dashboards/RoleDashboards.tsx#L75), [RoleDashboards.tsx:188](src/pages/dashboards/RoleDashboards.tsx#L188), [RoleDashboards.tsx:361](src/pages/dashboards/RoleDashboards.tsx#L361) છે. |

**Permission બદલતી વખતે ચાર જગ્યાએ જુઓ.** Dashboardની links, `App.tsx`નું `allowedRoles`, પાનાની અંદર `canPublish`, `canApply` કે `allowedSemesters` જેવી શરત અને Supabaseની data access policy. મેનુ છુપાવવાથી સીધો URL અથવા database access બદલાતો નથી. [બધા routes જુઓ](#site-map).

## Registration code

**ફાઇલ** — `src/pages/public/StudentRegisterPage.tsx`. ઉદાહરણ તરીકે enrollment બદલવા `Ctrl+P` → `StudentRegisterPage.tsx:758`. UI પછી તેની check અને submit પંક્તિ પણ જુઓ.

| Step | સ્ક્રીન પરના fields | નિયમ અને save સુધીનો રસ્તો |
| --- | --- | --- |
| 1 · Personal | [StudentRegisterPage.tsx:579–708](src/pages/public/StudentRegisterPage.tsx#L579-L708) | [StudentRegisterPage.tsx:279–290](src/pages/public/StudentRegisterPage.tsx#L279-L290) required fields. [StudentRegisterPage.tsx:93–98](src/pages/public/StudentRegisterPage.tsx#L93-L98) પર dropdown values, MIME અને photo limit. `blood_group` અને `pwd`નું રૂપાંતર [StudentRegisterPage.tsx:397–399](src/pages/public/StudentRegisterPage.tsx#L397-L399). |
| 2 · Academic | [StudentRegisterPage.tsx:710–777](src/pages/public/StudentRegisterPage.tsx#L710-L777) | [StudentRegisterPage.tsx:168–213](src/pages/public/StudentRegisterPage.tsx#L168-L213) active course અને semester load, [StudentRegisterPage.tsx:291–295](src/pages/public/StudentRegisterPage.tsx#L291-L295) validation. [StudentRegisterPage.tsx:400–404](src/pages/public/StudentRegisterPage.tsx#L400-L404) પર course, year, semester, enrollment, roll save થાય છે. |
| 3 · Contact | [StudentRegisterPage.tsx:779–806](src/pages/public/StudentRegisterPage.tsx#L779-L806) | [StudentRegisterPage.tsx:296–323](src/pages/public/StudentRegisterPage.tsx#L296-L323) email, mobile અને `check_student_uniqueness`. Enrollmentની duplicate check પણ અહીં છે. |
| 4 · Address | [StudentRegisterPage.tsx:808–870](src/pages/public/StudentRegisterPage.tsx#L808-L870) | [StudentRegisterPage.tsx:324–338](src/pages/public/StudentRegisterPage.tsx#L324-L338) address અને છ અંકનો PIN. [StudentRegisterPage.tsx:407–412](src/pages/public/StudentRegisterPage.tsx#L407-L412) માં submit values. |
| 5 · Guardian | [StudentRegisterPage.tsx:872–909](src/pages/public/StudentRegisterPage.tsx#L872-L909) | [StudentRegisterPage.tsx:339–347](src/pages/public/StudentRegisterPage.tsx#L339-L347) name, relationship, mobile. [StudentRegisterPage.tsx:413–415](src/pages/public/StudentRegisterPage.tsx#L413-L415) માં submit values. |
| 6 · Password | [StudentRegisterPage.tsx:911–963](src/pages/public/StudentRegisterPage.tsx#L911-L963) | [StudentRegisterPage.tsx:100–111](src/pages/public/StudentRegisterPage.tsx#L100-L111) strength display. [StudentRegisterPage.tsx:348–357](src/pages/public/StudentRegisterPage.tsx#L348-L357) અને [StudentRegisterPage.tsx:368–371](src/pages/public/StudentRegisterPage.tsx#L368-L371) validation. Passwordને local draftમાં ઉમેરશો નહીં. |
| 7 · Preview | [StudentRegisterPage.tsx:965–1003](src/pages/public/StudentRegisterPage.tsx#L965-L1003) | [StudentRegisterPage.tsx:1005–1072](src/pages/public/StudentRegisterPage.tsx#L1005-L1072) buttons, [StudentRegisterPage.tsx:363–437](src/pages/public/StudentRegisterPage.tsx#L363-L437) `handleSubmitRegistration`, [StudentRegisterPage.tsx:454–502](src/pages/public/StudentRegisterPage.tsx#L454-L502) success screen. |

### Field checklist

જો એક field ઉમેરવી કે બદલવી હોય તો આ ક્રમમાં ચાલો. **Roll Number** માટે નીચેની પંક્તિઓ એક જ value કયા કયા ભાગમાં વપરાય છે તે બતાવે છે.

1. **Data** — [StudentRegisterPage.tsx:26–53](src/pages/public/StudentRegisterPage.tsx#L26-L53) `RegistrationDraft`માં `roll_number` લાઇન 40 પર અને [StudentRegisterPage.tsx:55–81](src/pages/public/StudentRegisterPage.tsx#L55-L81) `INITIAL_DRAFT`માં લાઇન 69 પર છે. Saved draft ફરી ખોલવા [StudentRegisterPage.tsx:113–129](src/pages/public/StudentRegisterPage.tsx#L113-L129) અને લખવા [StudentRegisterPage.tsx:215–223](src/pages/public/StudentRegisterPage.tsx#L215-L223) જુઓ.
2. **Input** — [StudentRegisterPage.tsx:766–775](src/pages/public/StudentRegisterPage.tsx#L766-L775) પર `value={form.roll_number}` અને `updateField`. Roll Number અને Enrollment બંને હાલ optional છે. Required કરવાનો નિર્ણય લો તો label, `validateAndNext`, submit અને serverનો નિયમ સાથે મેળવો.
3. **Preview અને payload** — [StudentRegisterPage.tsx:991](src/pages/public/StudentRegisterPage.tsx#L991) પર preview, [StudentRegisterPage.tsx:404](src/pages/public/StudentRegisterPage.tsx#L404) પર `trim()` પછી ખાલી value `null` બને છે. [StudentRegisterPage.tsx:389–418](src/pages/public/StudentRegisterPage.tsx#L389-L418) નું `register-student` server પર શું સ્વીકારે છે તે તપાસો.
4. **સુધારો** — [HodStudentsPage.tsx:40–41](src/pages/hod/HodStudentsPage.tsx#L40-L41) અને [RegistrationStatusPage.tsx:59–60](src/pages/public/RegistrationStatusPage.tsx#L59-L60) ની keys મેળવો. HOD edit [HodStudentsPage.tsx:780–783](src/pages/hod/HodStudentsPage.tsx#L780-L783) અને [HodStudentsPage.tsx:295](src/pages/hod/HodStudentsPage.tsx#L295). Student edit [StudentProfilePage.tsx:171–176](src/pages/student/StudentProfilePage.tsx#L171-L176) અને [StudentProfilePage.tsx:68](src/pages/student/StudentProfilePage.tsx#L68). CSV [HodStudentsPage.tsx:365](src/pages/hod/HodStudentsPage.tsx#L365) અને [HodStudentsPage.tsx:376](src/pages/hod/HodStudentsPage.tsx#L376).
5. **જૂના records** — [database.ts:962](src/types/database.ts#L962), [database.ts:1004](src/types/database.ts#L1004) અને [database.ts:1045](src/types/database.ts#L1045) માં `roll_number` nullable છે. ખાલી, `007` અને `BR-042` જેવી valuesથી તપાસો. આગળના શૂન્ય જાળવવા તેને string જ રાખો.

**નવો step ઉમેરવો હોય તો** `STEP_TITLES` [StudentRegisterPage.tsx:83–91](src/pages/public/StudentRegisterPage.tsx#L83-L91), `Math.min(7, …)` [StudentRegisterPage.tsx:359](src/pages/public/StudentRegisterPage.tsx#L359), counter [StudentRegisterPage.tsx:531](src/pages/public/StudentRegisterPage.tsx#L531), બંને progress ગણતરી [StudentRegisterPage.tsx:551–575](src/pages/public/StudentRegisterPage.tsx#L551-L575) અને Next / Preview / Submit [StudentRegisterPage.tsx:1030–1052](src/pages/public/StudentRegisterPage.tsx#L1030-L1052) તપાસો. જૂનો saved draft કયા step પર ફરી ખૂલશે તે પણ તપાસો.

**Photo flow** — [StudentRegisterPage.tsx:258–273](src/pages/public/StudentRegisterPage.tsx#L258-L273) file check → [StudentRegisterPage.tsx:509–519](src/pages/public/StudentRegisterPage.tsx#L509-L519) crop callback → [PhotoCropModal.tsx:60–72](src/components/registration/PhotoCropModal.tsx#L60-L72) JPEG બનાવે છે → [StudentRegisterPage.tsx:376–386](src/pages/public/StudentRegisterPage.tsx#L376-L386) પર `student-photos`માં upload. જૂના draftમાંથી ફોટો ફરી બનાવવાનો કોડ [StudentRegisterPage.tsx:144–155](src/pages/public/StudentRegisterPage.tsx#L144-L155) છે.

## Student management

મુખ્ય ફાઇલ `src/pages/hod/HodStudentsPage.tsx`. Dashboard પરની Approvals link `/hod/students?status=pending` ખોલે છે. એ માટે જુદી approvals ફાઇલ શોધવાની જરૂર નથી.

| ફેરફાર | ક્યાં જોવું | શું ધ્યાનમાં રાખવું |
| --- | --- | --- |
| List, pagination અને counts | [HodStudentsPage.tsx:86–118](src/pages/hod/HodStudentsPage.tsx#L86-L118) · [studentPages.ts:3–22](src/lib/studentPages.ts#L3-L22) · [HodStudentsPage.tsx:431–438](src/pages/hod/HodStudentsPage.tsx#L431-L438) | `loadData` records લાવે છે. `studentPages` ચોક્કસ count સુધી બીજી batch મંગાવે છે. Dashboardના counts માટે [RoleDashboards.tsx:56–98](src/pages/dashboards/RoleDashboards.tsx#L56-L98) પણ જુઓ. |
| નામ, ID, status, course, semester search | [HodStudentsPage.tsx:61–71](src/pages/hod/HodStudentsPage.tsx#L61-L71) · [HodStudentsPage.tsx:120–135](src/pages/hod/HodStudentsPage.tsx#L120-L135) · [HodStudentsPage.tsx:440–483](src/pages/hod/HodStudentsPage.tsx#L440-L483) | `setStatusFilter` URL બદલે છે. `filtered` list નિયંત્રિત કરે છે. [Roll Number ઉદાહરણ](#roll-number-search). |
| Studentની details અને edit form | [HodStudentsPage.tsx:137–156](src/pages/hod/HodStudentsPage.tsx#L137-L156) · [HodStudentsPage.tsx:580–606](src/pages/hod/HodStudentsPage.tsx#L580-L606) · [HodStudentsPage.tsx:745–829](src/pages/hod/HodStudentsPage.tsx#L745-L829) | `openStudent`માં form ભરો. માત્ર input ઉમેરવાથી જૂની value editમાં દેખાશે નહીં. |
| Email / mobile સુધારો | [HodStudentsPage.tsx:144–145](src/pages/hod/HodStudentsPage.tsx#L144-L145) · [HodStudentsPage.tsx:785–796](src/pages/hod/HodStudentsPage.tsx#L785-L796) · [HodStudentsPage.tsx:263–312](src/pages/hod/HodStudentsPage.tsx#L263-L312) | `handleSaveEdit`માં format validate થાય છે અને `students` table update થાય છે. Login identifier પણ બદલાયો છે કે નહીં તે test accountથી ચકાસો. અહીંથી Auth email sync થઈ જાય છે તેવી ખાતરી કોડમાં દેખાતી નથી. |
| મંજૂર કે નામંજૂર | [HodStudentsPage.tsx:173–198](src/pages/hod/HodStudentsPage.tsx#L173-L198) · [HodStudentsPage.tsx:200–228](src/pages/hod/HodStudentsPage.tsx#L200-L228) · [HodStudentsPage.tsx:667–695](src/pages/hod/HodStudentsPage.tsx#L667-L695) | `handleApprove` → `active`, `handleReject` → `rejected`. વિદ્યાર્થીને દેખાતા જવાબ માટે [RegistrationStatusPage.tsx:202–253](src/pages/public/RegistrationStatusPage.tsx#L202-L253). |
| Correction | [HodStudentsPage.tsx:26–42](src/pages/hod/HodStudentsPage.tsx#L26-L42) · [HodStudentsPage.tsx:230–261](src/pages/hod/HodStudentsPage.tsx#L230-L261) · [HodStudentsPage.tsx:697–743](src/pages/hod/HodStudentsPage.tsx#L697-L743) | `CORRECTION_FIELD_OPTIONS`ની key અને [RegistrationStatusPage.tsx:45–61](src/pages/public/RegistrationStatusPage.tsx#L45-L61) ની `FIELD_LABELS` મેળવો. Check [RegistrationStatusPage.tsx:73–101](src/pages/public/RegistrationStatusPage.tsx#L73-L101), resubmit [RegistrationStatusPage.tsx:103–126](src/pages/public/RegistrationStatusPage.tsx#L103-L126) અને inputs [RegistrationStatusPage.tsx:255–296](src/pages/public/RegistrationStatusPage.tsx#L255-L296). |
| Graduated અને password | [HodStudentsPage.tsx:314–356](src/pages/hod/HodStudentsPage.tsx#L314-L356) · [HodStudentsPage.tsx:634–664](src/pages/hod/HodStudentsPage.tsx#L634-L664) · [HodStudentsPage.tsx:831–863](src/pages/hod/HodStudentsPage.tsx#L831-L863) | `handleGraduate` status બદલે છે. જૂનો record રહે છે. HOD edit અને reset પર `graduated`ની guard [HodStudentsPage.tsx:264](src/pages/hod/HodStudentsPage.tsx#L264) અને [HodStudentsPage.tsx:315](src/pages/hod/HodStudentsPage.tsx#L315) જુઓ. |
| Student પોતાનું profile બદલે | [StudentProfilePage.tsx:8–33](src/pages/student/StudentProfilePage.tsx#L8-L33) · [StudentProfilePage.tsx:34–85](src/pages/student/StudentProfilePage.tsx#L34-L85) · [StudentProfilePage.tsx:123–230](src/pages/student/StudentProfilePage.tsx#L123-L230) | `isGraduated` save અટકાવે છે. Enrollment બતાવાય છે અને Roll Numberનું input છે. Passwordનું form [StudentProfilePage.tsx:233–259](src/pages/student/StudentProfilePage.tsx#L233-L259) અને handler [StudentProfilePage.tsx:87–105](src/pages/student/StudentProfilePage.tsx#L87-L105) અલગ છે. |
| CSV export | [HodStudentsPage.tsx:358–391](src/pages/hod/HodStudentsPage.tsx#L358-L391) | `headers`ની લાઇન સાથે `filtered.map`માં એ જ ક્રમમાં value મૂકો. ઉદાહરણ તરીકે `'Roll No'`ની સામે `s.roll_number` આવે છે. |
| Activity Log | [HodStudentsPage.tsx:158–171](src/pages/hod/HodStudentsPage.tsx#L158-L171) · [HodActivityLogsPage.tsx:14–32](src/pages/hod/HodActivityLogsPage.tsx#L14-L32) · [HodActivityLogsPage.tsx:44–82](src/pages/hod/HodActivityLogsPage.tsx#L44-L82) | `logHodAction` event લખે છે. `actor_role` filter અને લાઇન 20ની `.limit(100)` log list માટે છે. |

## Faculty and academics

| ફેરફાર | ફાઇલ અને લાઇનો | શું શોધવું |
| --- | --- | --- |
| Faculty account બનાવવું | [HodFacultyPage.tsx:44–60](src/pages/hod/HodFacultyPage.tsx#L44-L60) · [HodFacultyPage.tsx:573–726](src/pages/hod/HodFacultyPage.tsx#L573-L726) · [HodFacultyPage.tsx:98–157](src/pages/hod/HodFacultyPage.tsx#L98-L157) | `addForm`, `handleCreateFaculty` અને `create_faculty`. [HodFacultyPage.tsx:655–702](src/pages/hod/HodFacultyPage.tsx#L655-L702) પર optional fields અને photo. Fieldને required બનાવતાં form, handler અને server સાથે જુઓ. |
| Faculty edit, status અને password | [HodFacultyPage.tsx:159–229](src/pages/hod/HodFacultyPage.tsx#L159-L229) · [HodFacultyPage.tsx:728–825](src/pages/hod/HodFacultyPage.tsx#L728-L825) | `handleSaveEdit` સીધું `faculty` બદલે છે. `toggle_status` અને `reset_password` માટે `hod-faculty-actions` છે. |
| શિક્ષક પોતાનું profile બદલે | [FacultyProfilePage.tsx:30–50](src/pages/faculty/FacultyProfilePage.tsx#L30-L50) · [FacultyProfilePage.tsx:52–91](src/pages/faculty/FacultyProfilePage.tsx#L52-L91) · [FacultyProfilePage.tsx:93–114](src/pages/faculty/FacultyProfilePage.tsx#L93-L114) · [FacultyProfilePage.tsx:122–154](src/pages/faculty/FacultyProfilePage.tsx#L122-L154) | `handlePhotoChange`, `handleSave`, `handleChangePassword` અને HOD નિયંત્રિત માહિતી. Website પરનો ફોટો [CMS](#website-cms)માં છે. |
| Semester Teacher | [HodFacultyPage.tsx:72–80](src/pages/hod/HodFacultyPage.tsx#L72-L80) · [HodFacultyPage.tsx:279–281](src/pages/hod/HodFacultyPage.tsx#L279-L281) · [HodFacultyPage.tsx:434–478](src/pages/hod/HodFacultyPage.tsx#L434-L478) · [HodFacultyPage.tsx:231–249](src/pages/hod/HodFacultyPage.tsx#L231-L249) | `selectedCourseId`થી course પસંદ થાય છે. `handleAssignSemesterTeacher`ની `upsert` key છે `course_id,semester_number`. |
| Subject assignment | [HodFacultyPage.tsx:251–277](src/pages/hod/HodFacultyPage.tsx#L251-L277) · [HodFacultyPage.tsx:492–569](src/pages/hod/HodFacultyPage.tsx#L492-L569) | `handleAssignSubject` અને `handleRemoveAssignment`. [HodFacultyPage.tsx:281](src/pages/hod/HodFacultyPage.tsx#L281) પર `semSubjects` કયા semesterનાં subjects બતાવવા તે નક્કી કરે છે. |
| Academic year | [HodAcademicsPage.tsx:26–76](src/pages/hod/HodAcademicsPage.tsx#L26-L76) · [HodAcademicsPage.tsx:155–193](src/pages/hod/HodAcademicsPage.tsx#L155-L193) | `handleAddYear`, `handleSetCurrentYear` અને `academic_years`. |
| BRSના 4 વર્ષ અને 8 semester | [HodAcademicsPage.tsx:78–111](src/pages/hod/HodAcademicsPage.tsx#L78-L111) · [HodAcademicsPage.tsx:195–230](src/pages/hod/HodAcademicsPage.tsx#L195-L230) | `duration_years` અને `total_semesters` પછી `semRows` બને છે. આ કોડ નવો course બનાવતી વખતે ચાલે છે. જૂના courseના rows અલગથી તપાસો. |
| Subject ઉમેરવો કે કાઢવો | [HodAcademicsPage.tsx:113–144](src/pages/hod/HodAcademicsPage.tsx#L113-L144) · [HodAcademicsPage.tsx:232–297](src/pages/hod/HodAcademicsPage.tsx#L232-L297) | `handleAddSubject` અને `handleDeleteSubject`. જોડાયેલી faculty assignments અને timetable entries તપાસો. |

**Semester બદલતાં ખાસ ધ્યાન** — કોડમાં `[1, 2, 3, 4, 5, 6, 7, 8]` શોધો. Course creation ઉપરાંત [HodStudentsPage.tsx:467](src/pages/hod/HodStudentsPage.tsx#L467) અને [HodStudentsPage.tsx:805](src/pages/hod/HodStudentsPage.tsx#L805), [HodFacultyPage.tsx:455](src/pages/hod/HodFacultyPage.tsx#L455) અને [HodFacultyPage.tsx:513](src/pages/hod/HodFacultyPage.tsx#L513), [HodAcademicsPage.tsx:253](src/pages/hod/HodAcademicsPage.tsx#L253), [RoleDashboards.tsx:130](src/pages/dashboards/RoleDashboards.tsx#L130), [AttendanceMarkPage.tsx:27](src/pages/attendance/AttendanceMarkPage.tsx#L27), [TimetableManagePage.tsx:27](src/pages/timetable/TimetableManagePage.tsx#L27) અને [NoticesPortalPage.tsx:211](src/pages/portal/NoticesPortalPage.tsx#L211) પર પણ યાદી છે. Registrationમાં પસંદગી `semesters` tableમાંથી આવે છે.

**એકથી વધુ course હોય ત્યારે** — ફાળવણીમાં course અને semester બંને સચવાય છે. [AuthContext.tsx:105–113](src/contexts/AuthContext.tsx#L105-L113) ફક્ત `semester_number` વાંચે છે અને [LeaveManagementPage.tsx:97–112](src/pages/leave/LeaveManagementPage.tsx#L97-L112) પણ semesterથી filter કરે છે. બે coursesમાં સમાન semester હોય ત્યારે test accountsથી teacherની હદ અને serverની policy બંને ચકાસો.

## Academic workflows

### Attendance code

| કામ | કોડ |
| --- | --- |
| તારીખ, હાજરીનાં ચિહ્નો અને role | [AttendanceMarkPage.tsx:13–32](src/pages/attendance/AttendanceMarkPage.tsx#L13-L32) માં `getTodayIST`, `STATUS_BUTTONS` અને `allowedSemesters`. [AttendanceMarkPage.tsx:163–177](src/pages/attendance/AttendanceMarkPage.tsx#L163-L177) પર ફાળવણી વગરની screen. |
| કયા વિદ્યાર્થીઓ દેખાય | [AttendanceMarkPage.tsx:55–81](src/pages/attendance/AttendanceMarkPage.tsx#L55-L81) માં course, semester અને active status. `attendance_records` અને holidayની `academic_calendar` query પણ અહીં છે. |
| જૂની તારીખ કે holiday પર lock | [AttendanceMarkPage.tsx:97–111](src/pages/attendance/AttendanceMarkPage.tsx#L97-L111) માં `is_locked` કે જૂની attendance row મળે તો lock થાય છે. [AttendanceMarkPage.tsx:212–217](src/pages/attendance/AttendanceMarkPage.tsx#L212-L217) માં dateનું મહત્તમ મૂલ્ય આજ છે. [AttendanceMarkPage.tsx:227–236](src/pages/attendance/AttendanceMarkPage.tsx#L227-L236) અને [AttendanceMarkPage.tsx:287–308](src/pages/attendance/AttendanceMarkPage.tsx#L287-L308) માં edit controls છે. |
| Mark All, Reset અને Submit | [AttendanceMarkPage.tsx:119–161](src/pages/attendance/AttendanceMarkPage.tsx#L119-L161) માં `handleSubmit` ખાલી marks રોકે છે. [AttendanceMarkPage.tsx:140–151](src/pages/attendance/AttendanceMarkPage.tsx#L140-L151) પર `student_id,attendance_date`ની જોડીથી `upsert` થાય છે. |
| વિદ્યાર્થીની history | [StudentAttendancePage.tsx:11–16](src/pages/attendance/StudentAttendancePage.tsx#L11-L16) પર `STATUS_DISPLAY`, [StudentAttendancePage.tsx:29–64](src/pages/attendance/StudentAttendancePage.tsx#L29-L64) date range અને holiday, [StudentAttendancePage.tsx:78–198](src/pages/attendance/StudentAttendancePage.tsx#L78-L198) list. Dashboard badge [RoleDashboards.tsx:318–323](src/pages/dashboards/RoleDashboards.tsx#L318-L323) અને data [RoleDashboards.tsx:342–347](src/pages/dashboards/RoleDashboards.tsx#L342-L347). |

**દિવસમાં એક entry અને એક જ વાર edit બે અલગ નિયમો છે.** આ frontend એક જ વિદ્યાર્થી અને તારીખની row ફરી update કરે છે. [AttendanceMarkPage.tsx:129–151](src/pages/attendance/AttendanceMarkPage.tsx#L129-L151) માં કેટલા edits થયા તેનો counter નથી. જૂની તારીખની કોઈ row ન હોય ત્યારે પણ UIની lock શરત અલગથી તપાસો. ચોક્કસ એક જ સુધારો મંજૂર કરવો હોય તો backendનો નિયમ તપાસીને પહેલાં stagingમાં પ્રથમ save, એક સુધારો, બીજો સુધારો અને બીજા દિવસની સ્થિતિ અજમાવો.

### Timetable code

- **Manage** — [TimetableManagePage.tsx:14–27](src/pages/timetable/TimetableManagePage.tsx#L14-L27) માં `DAYS` અને allowed semesters. [TimetableManagePage.tsx:52–95](src/pages/timetable/TimetableManagePage.tsx#L52-L95) માં courses, faculty, subjects, draft entries અને break settings. [TimetableManagePage.tsx:207–220](src/pages/timetable/TimetableManagePage.tsx#L207-L220) પર access ચેક.
- **Draft** — [TimetableManagePage.tsx:101–146](src/pages/timetable/TimetableManagePage.tsx#L101-L146) માં lecture ઉમેરવું, break overlap અને delete. [TimetableManagePage.tsx:148–174](src/pages/timetable/TimetableManagePage.tsx#L148-L174) માં `handleSaveBreak`. Form [TimetableManagePage.tsx:263–400](src/pages/timetable/TimetableManagePage.tsx#L263-L400) અને grid [TimetableManagePage.tsx:403–453](src/pages/timetable/TimetableManagePage.tsx#L403-L453).
- **Publish** — [TimetableManagePage.tsx:176–205](src/pages/timetable/TimetableManagePage.tsx#L176-L205) `publish_timetable` બોલાવે છે. [TimetableViewPage.tsx:33–53](src/pages/timetable/TimetableViewPage.tsx#L33-L53) માત્ર `is_draft = false` લોડ કરે છે. Student માટે course + semester અને Faculty માટે faculty ID filter છે. દિવસનાં labels [TimetableViewPage.tsx:18–26](src/pages/timetable/TimetableViewPage.tsx#L18-L26) માં પણ છે.

### Leave and messages

| કામ | કોડ તથા અસર |
| --- | --- |
| Leave type, form, history | [LeaveManagementPage.tsx:21–34](src/pages/leave/LeaveManagementPage.tsx#L21-L34) `LEAVE_TYPES` અને `canApply`, [LeaveManagementPage.tsx:120–188](src/pages/leave/LeaveManagementPage.tsx#L120-L188) create/edit અને [LeaveManagementPage.tsx:190–204](src/pages/leave/LeaveManagementPage.tsx#L190-L204) cancel. Form [LeaveManagementPage.tsx:242–317](src/pages/leave/LeaveManagementPage.tsx#L242-L317) અને history [LeaveManagementPage.tsx:319–392](src/pages/leave/LeaveManagementPage.tsx#L319-L392). |
| Leave approval | [LeaveManagementPage.tsx:60–114](src/pages/leave/LeaveManagementPage.tsx#L60-L114) `loadLeaves`, [LeaveManagementPage.tsx:395–410](src/pages/leave/LeaveManagementPage.tsx#L395-L410) `canApproveThis`, [LeaveManagementPage.tsx:206–226](src/pages/leave/LeaveManagementPage.tsx#L206-L226) `handleReview`. HOD facultyની અને Semester Teacher studentની leave review કરે છે. |
| Notice કોણ મૂકી શકે | [NoticesPortalPage.tsx:23–42](src/pages/portal/NoticesPortalPage.tsx#L23-L42) `CATEGORIES`, `AUDIENCES` અને `canPublish`. [NoticesPortalPage.tsx:73–138](src/pages/portal/NoticesPortalPage.tsx#L73-L138) માં Event date અને selected semesterની શરત, attachments અને insert. Deleteની શરત [NoticesPortalPage.tsx:287](src/pages/portal/NoticesPortalPage.tsx#L287) અને handler [NoticesPortalPage.tsx:140–150](src/pages/portal/NoticesPortalPage.tsx#L140-L150). |
| Public notices અને events | [PublicNoticesPage.tsx:10–34](src/pages/public/PublicNoticesPage.tsx#L10-L34) અને [HomePage.tsx:43–48](src/pages/public/HomePage.tsx#L43-L48) `Public Website` audience વાંચે છે. [PublicLayout.tsx:62–68](src/components/public/PublicLayout.tsx#L62-L68) માં category links. Category ઉમેરો ત્યારે [database.ts:1304–1315](src/types/database.ts#L1304-L1315) સાથે backendની માન્ય values ચકાસો. |
| Calendar | [AcademicCalendarPage.tsx:22–69](src/pages/portal/AcademicCalendarPage.tsx#L22-L69) load, add, delete. [AcademicCalendarPage.tsx:89–132](src/pages/portal/AcademicCalendarPage.tsx#L89-L132) HOD form અને [AcademicCalendarPage.tsx:164–173](src/pages/portal/AcademicCalendarPage.tsx#L164-L173) `notice_id` હોય ત્યારે delete buttonની શરત. Holidayનો ઉપયોગ [attendance](#attendance-code)માં થાય છે. |
| Complaint મોકલવી કે જોવી | [ComplaintsPage.tsx:15–38](src/pages/portal/ComplaintsPage.tsx#L15-L38) `canSend` અને list, [ComplaintsPage.tsx:44–86](src/pages/portal/ComplaintsPage.tsx#L44-L86) upload અને insert, [ComplaintsPage.tsx:108–143](src/pages/portal/ComplaintsPage.tsx#L108-L143) form અને [ComplaintsPage.tsx:147–191](src/pages/portal/ComplaintsPage.tsx#L147-L191) list. `loadComplaints`માં પોતાનાં recordsનું explicit filter નથી. Supabase policy કોણ શું વાંચી શકે તે stagingમાં ચકાસો. |

## Data and backend

**આ ZIPમાં** Library અને public staff માટે [SQL તથા Edge Function](#library-backend-setup) છે. બાકીના modules માટે જૂના Supabase projectમાં રહેલા functions અને policies જરૂરી છે. મૂળ databaseની સંપૂર્ણ backup આ ZIPમાં નથી.

| કામ | કોડ |
| --- | --- |
| Config અને error | [supabase.ts:4–11](src/lib/supabase.ts#L4-L11) માં `VITE_SUPABASE_URL` અને `VITE_SUPABASE_ANON_KEY`, [supabase.ts:13–55](src/lib/supabase.ts#L13-L55) `extractEdgeFunctionError`. સ્થાનિક values `.env.local`માં જ રાખો. |
| Registration અને correction | [StudentRegisterPage.tsx:309–313](src/pages/public/StudentRegisterPage.tsx#L309-L313) `check_student_uniqueness`, [StudentRegisterPage.tsx:389–418](src/pages/public/StudentRegisterPage.tsx#L389-L418) `register-student`, [RegistrationStatusPage.tsx:79–81](src/pages/public/RegistrationStatusPage.tsx#L79-L81) તથા [RegistrationStatusPage.tsx:109–116](src/pages/public/RegistrationStatusPage.tsx#L109-L116) `check-application-status`. |
| Account functions | [AuthContext.tsx:183–202](src/contexts/AuthContext.tsx#L183-L202) `resolve_login_email`, [HodFacultyPage.tsx:122–128](src/pages/hod/HodFacultyPage.tsx#L122-L128) `hod-faculty-actions` અને [HodStudentsPage.tsx:321–327](src/pages/hod/HodStudentsPage.tsx#L321-L327) `hod-student-actions`. |
| Public media | [storage.ts:3–22](src/lib/storage.ts#L3-L22) `uploadPublicFile` upload કરીને public URL મેળવે છે. Bucketsની યાદી લાઇન 4 પર છે. ફોટો crop કરવાનો કોડ [PhotoCropModal.tsx:60–72](src/components/registration/PhotoCropModal.tsx#L60-L72) માં છે. |
| Leave અને complaint files | [LeaveManagementPage.tsx:134–146](src/pages/leave/LeaveManagementPage.tsx#L134-L146) અને [ComplaintsPage.tsx:50–63](src/pages/portal/ComplaintsPage.tsx#L50-L63) upload કરે છે. [storage.ts:24–34](src/lib/storage.ts#L24-L34) `openPrivateAttachment` 300 સેકન્ડની signed link બનાવે છે. |
| RPC arguments, status અને roles | [database.ts:1249–1276](src/types/database.ts#L1249-L1276) માં signatures અને [database.ts:1277–1323](src/types/database.ts#L1277-L1323) માં enums છે. `Row` વાંચવા, `Insert` નવો record અને `Update` સુધારવા માટેના types દર્શાવે છે. |

### Table index

દરેક કડી `src/types/database.ts`માં આ ટેબલનું structure ખોલે છે. સંબંધિત કોડ શોધવા `Ctrl+Shift+F`માં નામ મૂકો, દાખલા તરીકે `.from('attendance_records')`.

| વિષય | Table અને line range |
| --- | --- |
| Student અને login | [profiles:758–794](src/types/database.ts#L758-L794) · [student_academic_history:868–930](src/types/database.ts#L868-L930) · [students:931–1079](src/types/database.ts#L931-L1079) |
| Faculty અને ફાળવણી | [faculty:503–583](src/types/database.ts#L503-L583) · [faculty_subject_assignments:584–623](src/types/database.ts#L584-L623) · [semester_teachers:795–834](src/types/database.ts#L795-L834) |
| Course અને subjects | [academic_years:69–90](src/types/database.ts#L69-L90) · [courses:472–502](src/types/database.ts#L472-L502) · [semesters:835–867](src/types/database.ts#L835-L867) · [subjects:1080–1118](src/types/database.ts#L1080-L1118) |
| હાજરી, calendar અને timetable | [academic_calendar:17–68](src/types/database.ts#L17-L68) · [attendance_correction_logs:133–188](src/types/database.ts#L133-L188) · [attendance_records:189–250](src/types/database.ts#L189-L250) · [timetable_entries:1119–1189](src/types/database.ts#L1119-L1189) · [timetable_settings:1190–1244](src/types/database.ts#L1190-L1244) |
| Website CMS | [cms_banners:251–293](src/types/database.ts#L251-L293) · [cms_contact_info:294–321](src/types/database.ts#L294-L321) · [cms_gallery_albums:322–349](src/types/database.ts#L322-L349) · [cms_gallery_photos:350–382](src/types/database.ts#L350-L382) · [cms_public_faculty:383–422](src/types/database.ts#L383-L422) |
| Library અને public staff | [Loans, sales, librarians અને public_choices](supabase/migrations/202612310002_library.sql) · [Types](src/lib/library.ts) |
| Logs, complaints, leave અને notices | [activity_logs:91–132](src/types/database.ts#L91-L132) · [complaints:423–471](src/types/database.ts#L423-L471) · [leave_applications:624–700](src/types/database.ts#L624-L700) · [notices:701–757](src/types/database.ts#L701-L757) |

## Adding a page

ઉદાહરણ તરીકે જાહેર `/facilities` પાનું બનાવતાં આ ક્રમ વાપરો. હાલની `/campus#facilities` કડી જ પૂરતી હોય તો [PublicInfoPages.tsx:96–124](src/pages/public/PublicInfoPages.tsx#L96-L124) માં એ વિભાગનું લખાણ સુધારવું પૂરતું છે.

1. `src/pages/public/FacilitiesPage.tsx`માં `FacilitiesPage` export કરો. [PublicInfoPages.tsx:96–124](src/pages/public/PublicInfoPages.tsx#L96-L124) ના `CampusPage`ની જેમ `PageMeta`, title અને content આપો.
```tsx
import { PageMeta } from '@/components/seo/PageMeta'

export function FacilitiesPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <PageMeta title="Facilities | BMS" description="Campus facilities in Ziliya" />
      <h1 className="text-2xl font-bold">Campus facilities</h1>
      <p className="mt-3">Library and hostel</p>
    </section>
  )
}
```

2. [App.tsx:6–17](src/App.tsx#L6-L17) પાસે import ઉમેરો અને [App.tsx:49–56](src/App.tsx#L49-L56) માં બીજી public routes સાથે નીચેની route ઉમેરો. `PublicLayout` header અને footer આપે છે.

```tsx
import { FacilitiesPage } from '@/pages/public/FacilitiesPage'
```

```tsx
<Route path="/facilities" element={<PublicLayout><FacilitiesPage /></PublicLayout>} />
```

3. [PublicLayout.tsx:53–59](src/components/public/PublicLayout.tsx#L53-L59) માં Campus હેઠળ `to: '/campus#facilities'`ની જગ્યાએ `to: '/facilities'` કરો. નવી કડી desktop અને ફોન બંનેમાં ખોલો.
4. [public/sitemap.xml](public/sitemap.xml)માં `</urlset>` પહેલાં `<url><loc>https://bm-shah-ziliya.pages.dev/facilities</loc></url>` ઉમેરો. Direct URL, refresh, heading અને browser title તપાસો. [_redirects:1](public/_redirects#L1) SPA load કરે છે અને [App.tsx:264](src/App.tsx#L264) અજાણ્યો રસ્તો હોમપેજ પર મોકલે છે. ફક્ત HTTP 200 પરથી પાનું સાચું છે એવું નક્કી ન કરો.
5. **અંદરનું પાનું હોય તો** [App.tsx:90–97](src/App.tsx#L90-L97) ની `ProtectedRoute`ની રીત, [role menu](#login-and-dashboards) અને data policy વાપરો. બીજા role તથા logged-out browserથી પણ તપાસો. ખાનગી URL જાહેર sitemapમાં ઉમેરશો નહીં.

## Developer setup

React, TypeScript, Vite, Tailwind CSS અને Supabase વપરાય છે. કમાન્ડ્સ `package.json` ધરાવતા ફોલ્ડરમાં ચલાવો. આ ZIPમાં તે `bms` છે.

- **તૈયાર ZIP** — સ્થાનિક સેટિંગ્સ `.env.local`માં છે. અલગ પરીક્ષણ માટે staging પ્રોજેક્ટ વાપરો.
- **GitHub checkout** — [.env.example](.env.example)ની નકલ `.env.local` તરીકે રાખો. `VITE_SUPABASE_URL`માં project URL અને `VITE_SUPABASE_ANON_KEY`માં એ જ projectની publishable key મૂકો. પછી Vite ફરી શરૂ કરો.
- **સાવચેતી** — `.env.local` Gitમાં commit કરશો નહીં. Database password, service-role key અથવા HOD પાસવર્ડ frontendમાં ન મૂકશો.

| કમાન્ડ | કામ |
| --- | --- |
| `npm ci` | લોકફાઇલ પ્રમાણે dependencies ઇન્સ્ટોલ કરવી |
| `npm run test:connection` | નમૂનાનાં જવાબોથી connection checkerના tests ચલાવવા |
| `npm run check:connection` | Supabase Auth health અને જાહેર માહિતી વાંચીને તપાસવી |
| `node scripts/make-check.mjs` | પ્રોજેક્ટ બદલ્યા પછી ઉપરના ફોલ્ડરમાં નવો HTML checker બનાવવો |
| `npm run dev -- --host 127.0.0.1 --open` | સ્થાનિક પોર્ટલ ખોલવું |
| `npm run lint` | કોડની તપાસ કરવી |
| `npm run build` | TypeScript તપાસીને `dist/` બનાવવું |
| `npm run preview` | buildનું સ્થાનિક પૂર્વદર્શન જોવું |

**Backend** — આ frontendને તૈયાર Supabase Auth, PostgreSQL tables, access policies અને Storage જોઈએ છે. Database functionsમાં `resolve_login_email`, `check_student_uniqueness` અને `publish_timetable` વપરાય છે. Edge Functionsમાં `register-student`, `check-application-status`, `hod-student-actions` અને `hod-faculty-actions` વપરાય છે. હાજરી માટે `student_id` અને `attendance_date`ની જોડીને અનન્ય રાખતી database constraint તપાસો. Library માટે [ઉપરની setup સૂચના](#library-backend-setup) અનુસરો.

**પ્રકાશન** — Cloudflare Pagesમાં `package.json` ધરાવતું ફોલ્ડર પસંદ કરો. Build command `npm run build` અને output directory `dist` રાખો. બંને browser variables યોગ્ય environmentમાં સેટ કરો. માત્ર buildનું output પ્રકાશિત કરો. સાઇટની ZIP, ટેસ્ટ ફાઇલ કે સ્થાનિક સેટિંગ્સ અપલોડ કરશો નહીં.

**ચકાસણી** — જાહેર data check પાસ થાય તોપણ વ્યક્તિગત Login, મંજૂરી, ફોટા વગરની અરજી કે databaseમાં Save થવાનું અલગથી ચકાસવું પડે છે. Stagingમાં એક અરજી, HODની મંજૂરી, વિદ્યાર્થીનું લૉગિન, શિક્ષકની ફાળવણી અને આજની હાજરીનો પ્રવાહ અજમાવો. ફોનમાં **More**, બંને login અને banner પણ તપાસો.

## GitHub

**આ આવૃત્તિ માટે** GitHubની `04f24c0` સાથે ફેરફારો સરખાવી એક branchમાં `src`, `public`, `supabase`, `scripts` અને `README.md`ના ફેરફારો લો. `.env.local`, checker, offline sample, `node_modules` અને `dist` repositoryમાં ઉમેરશો નહીં.

ફક્ત README કે sitemapમાં લખાણ સુધારવું હોય ત્યારે નીચેની બે ફાઇલો ઉપયોગી છે.

| ફાઇલ | GitHubમાં સાચી જગ્યા | શું તપાસવું? |
| --- | --- | --- |
| [README.md](https://github.com/rushilprj/bms-smart-campus/blob/main/README.md) | પ્રોજેક્ટના મુખ્ય ફોલ્ડરમાં, `package.json`ની બાજુમાં | **Preview**માં ગુજરાતી અક્ષર, કોષ્ટકો અને વિભાગોની લિંક્સ |
| [sitemap.xml](https://github.com/rushilprj/bms-smart-campus/blob/main/public/sitemap.xml) | `public` ફોલ્ડરની અંદર | શરૂઆતમાં XMLની ઘોષણા, અંતે `</urlset>` અને વચ્ચે જાહેર પાનાં |

1. [ટીમની રિપોઝિટરી](https://github.com/rushilprj/bms-smart-campus) ખોલો. કઈ branch પર કામ કરો છો તે જુઓ. સાથે કામ કરતા સભ્યે નવી માહિતી ઉમેરી હોય તો તે જાળવો.
2. યોગ્ય ફાઇલ ખોલી ઉપરનું પેન્સિલ ચિહ્ન દબાવો. ફક્ત એક શબ્દ બદલવો હોય તો તે જ સુધારો. આખી ફાઇલ બદલવા ડાઉનલોડ કરેલી ફાઇલ **Notepad**માં ખોલી તેનું મૂળ લખાણ કૉપી કરો. બ્રાઉઝરમાં દેખાતું સજાવેલું પાનું કૉપી ન કરો.
3. ફેરફાર તપાસી **Commit changes** દબાવો. શું બદલ્યું તે ટૂંકમાં લખો. નવી branch બનાવી ટીમને સમીક્ષા માટે મોકલો. બંને ફાઇલો સુધારવી હોય તો બીજી ફાઇલ પણ એ જ branchમાં સુધારો.
4. લખવાનો અધિકાર ન હોય તો ઉપરની બે ફાઇલો જ ટીમના સભ્યને આપો. `.env.local`, સ્થાનિક checker, સંપૂર્ણ ZIP કે પાસવર્ડ જાહેર રિપોઝિટરીમાં મૂકશો નહીં.

README બદલવાથી વેબસાઇટનું લખાણ બદલાતું નથી. Sitemap બદલવાથી નવું પાનું બનતું નથી. સાઇટ પરનું પાનું બદલવા ઉપરની કામ પ્રમાણેની સૂચિ વાપરો. [GitHubની ફાઇલ બદલવાની સહાય](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)

## Operator guide

<details>
<summary>HOD, Faculty અને Student માટેનાં રોજિંદાં પગલાં ખોલો</summary>

**કોડિંગ જાણ્યા વગર વેબસાઇટ અને કોલેજ પોર્ટલમાં ફેરફાર કરવાની માર્ગદર્શિકા**

નીચે તમને જે કામ કરવું હોય તે પસંદ કરો. કયા વિભાગમાં જવું એ યાદ રાખવાની જરૂર નથી. **ઘાટા અંગ્રેજી શબ્દો** સ્ક્રીન પર દેખાતા નામ છે. `→` એટલે આગળ કયા બટન પર ક્લિક કરવું.

[કોલેજ વેબસાઇટ](https://bm-shah-ziliya.pages.dev/) · [HOD અને Faculty Login](https://bm-shah-ziliya.pages.dev/login/faculty) · [Student Login](https://bm-shah-ziliya.pages.dev/login/student) · [બધાં પાનાંની યાદી](#site-map)

> **પહેલી વાર ઉપયોગ કરો છો?** [અહીંથી શરૂ કરો](#start). ઉદાહરણ તરીકે, કોલેજનો ફોન નંબર બદલવો હોય તો **Login → Faculty Login → Website CMS → Contact Info** ખોલો. **Phone Number** સુધારી **Save Contact Info** દબાવો. પછી **View Public Website → Contact Us** પર નવો નંબર તપાસો.

## મારે શું બદલવું છે?

| મારું કામ | કોને અધિકાર છે? | સીધાં પગલાં |
| --- | --- | --- |
| સરનામું, ફોન, ઈમેલ કે નકશો સુધારવો | HOD | [Contact Info](#contact) |
| હોમપેજનો મોટો ફોટો, લખાણ કે બટન બદલવું | HOD | [Banners](#banners) |
| વેબસાઇટ પર શિક્ષક કે Librarian બતાવવા | HOD | [Faculty & Staff](#public-faculty) |
| પુસ્તક આપવું, પરત લેવું, વેચાણ અથવા history જોવી | Librarian / HOD | [Library](#library-and-public-staff) |
| કાર્યક્રમના ફોટા મૂકવા કે ખોટો ફોટો કાઢવો | HOD | [Gallery](#gallery) |
| જાહેર નોટિસ મૂકવી કે ચોક્કસ સેમેસ્ટરને જ મોકલવી | HOD, Faculty | [Notices](#notices) |
| કાર્યક્રમ, રજા કે કોલેજ પ્રવૃત્તિ ઉમેરવી | HOD, કાર્યક્રમની નોટિસ માટે Faculty પણ | [Calendar](#calendar) |
| શિક્ષકનું લૉગિન બનાવવું કે પાસવર્ડ બદલવો | HOD | [Faculty Accounts](#faculty-accounts) |
| કોને હાજરી ભરવા દેવી કે કયો વિષય સોંપવો | HOD | [Semester Teachers](#semester-teachers) |
| વર્ષ, કોર્સ કે વિષય ઉમેરવો | HOD | [Academics](#academics) |
| વિદ્યાર્થીનું રજિસ્ટ્રેશન કરવું કે અરજીની સ્થિતિ જોવી | વિદ્યાર્થી | [Registration](#registration) |
| અરજી મંજૂર કરવી, સુધારો મંગાવવો કે નામંજૂર કરવી | HOD | [Approvals](#approvals) |
| નામ, મોબાઇલ, ઈમેલ, રોલ નંબર, એનરોલમેન્ટ કે સેમેસ્ટર સુધારવું | HOD | [Student records](#student-records) |
| પોતાનો ફોટો, પ્રોફાઇલ કે પાસવર્ડ બદલવો | સંબંધિત ખાતાધારક | [My Profile](#my-profile) |
| હાજરી ભરવી કે આજની ભૂલ સુધારવી | HOD, સોંપાયેલ Semester Teacher | [Attendance](#attendance) |
| સમયપત્રક, પિરિયડ કે વિરામ બદલવો | HOD, સોંપાયેલ Semester Teacher | [Timetable](#timetable) |
| રજા માંગવી, મંજૂર કરવી કે ફરિયાદ મોકલવી | કામ પ્રમાણે અલગ | [Leave and complaints](#leave-and-complaints) |
| લોગો, કોલેજનું નામ, જૂના ફોટા, મેનુ કે આચાર્યનો સંદેશ બદલવો | પ્રોજેક્ટ ફાઇલ ધરાવતી ટીમ | [Manual changes](#manual-changes) |
| GitHubમાં આ માર્ગદર્શિકા કે sitemap બદલવાં | ફાઇલ બદલવાનો અધિકાર ધરાવતી ટીમ | [GitHub](#github) |
| ફેરફાર દેખાતો નથી, Login નથી થતું કે પાનું સફેદ છે | સૌ | [Troubleshooting](#troubleshooting) |

## Start

### પહેલાં સાચી વેબસાઇટ ખોલો

| મારી પાસે શું છે? | શું કરવું? |
| --- | --- |
| કોલેજની ચાલુ વેબસાઇટ | ઉપરની વેબસાઇટ લિંક ખોલો. HOD માટે **Login → Faculty Login** પસંદ કરો. |
| ટીમે આપેલી V2 ZIP | ZIP પર રાઇટ ક્લિક કરીને **Extract All** કરો. અંદર **bms → Start-BMS.cmd** ડબલ ક્લિક કરો. પહેલી વાર ઇન્ટરનેટ અને Node.js 22.12 અથવા નવું વર્ઝન જોઈએ. ખૂલેલી કાળી વિન્ડો ચાલુ રાખો. |
| ઉપર **Offline sample** દેખાય છે | અહીં test data વાપરો. Library અને CMSના નમૂનાના ફેરફારો આ tabમાં reload થાય ત્યાં સુધી રહેશે. |
| ફક્ત GitHubમાંથી લીધેલી ફાઇલો છે | [ટીમ માટે સેટઅપ](#developer-setup) જુઓ. GitHubની કૉપીમાં સ્થાનિક સેટિંગ્સ અને અલગથી બનાવેલો નમૂનો ન પણ હોય. |

**Librarian** માટે **Faculty Login → Librarian** પસંદ કરીને HODએ આપેલો ઈમેલ અને પાસવર્ડ વાપરો. **લૉગિન માટે** HOD અને શિક્ષક પોતાનું username, નોંધાયેલ ઈમેલ અથવા મોબાઇલ નંબર અને પાસવર્ડ વાપરે. વિદ્યાર્થી મંજૂરી પછી Student ID, નોંધાયેલ ઈમેલ અથવા મોબાઇલ નંબર અને પાસવર્ડથી પ્રવેશ કરે. HOD માટે અલગ જાહેર બટન નથી. લૉગિન થયેલા ખાતા પ્રમાણે પેનલ ખૂલે છે. જો તમે સ્થાનિક વર્ઝન વાપરતા હો તો એ જ વિન્ડોમાં **Login** દબાવો. આ માર્ગદર્શિકાની ઉપરની લિંક્સ ચાલુ વેબસાઇટ ખોલે છે.

**ફોનમાં** નીચે **More** ખોલો. **કમ્પ્યુટરમાં** ડાબી બાજુની યાદી જુઓ. જાહેર વેબસાઇટનું લખાણ કે ફોટા સંભાળવા માટે HODએ **Website CMS** ખોલવું. તેની અંદર ચાર ટૅબ છે — **Banners**, **Faculty & Staff**, **Gallery**, **Contact Info**.

### કોઈપણ ફેરફાર પહેલાં અને પછી

1. સાચું ખાતું, વ્યક્તિ, કોર્સ અને સેમેસ્ટર પસંદ કર્યાં છે તેની ખાતરી કરો. જૂનું લખાણ અને મૂળ ફોટો સાચવી રાખો.
2. એક વખત એક જ ફેરફાર કરો. **Save**, **Add** અથવા **Publish** એક જ વાર દબાવો. સફળતાનો સંદેશ વાંચો. ભૂલ આવે તો ફરી ઉમેરતાં પહેલાં યાદી તપાસો.
3. જાહેર ફેરફાર માટે **View Public Website** ખોલો. પાનું ફરી લોડ કરો. ફોન અને કમ્પ્યુટર બંનેમાં તપાસો. ખાનગી ફેરફાર માટે તે જ રેકોર્ડ ફરી ખોલો.
4. **લાલ કચરાપેટી એટલે Delete.** કેટલીક સ્ક્રીન પર દબાવતાં જ એન્ટ્રી દૂર થઈ શકે છે. CMSમાં પાછું લાવવાનું Undo બટન નથી.

> **સ્થાનિક પોર્ટલ પણ વાસ્તવિક રેકોર્ડ બદલી શકે છે.** સરનામું `127.0.0.1`થી શરૂ થતું હોય છતાં એ જ Supabase પ્રોજેક્ટ જોડાયેલો હોય તો Save કરેલો ફેરફાર કોલેજમાં પણ દેખાઈ શકે છે. પ્રેક્ટિસ માટે વાસ્તવિક વિદ્યાર્થીની અરજી કે હાજરી વાપરશો નહીં.

## Contact

**HOD → Website CMS → Contact Info**

1. **College Contact Information**માં જૂની વિગતો દેખાય ત્યાં સુધી રાહ જુઓ. બધાં ખાનાં અચાનક ખાલી દેખાય તો પાનું ફરી ખોલો.
2. **College Address**, **Phone Number** કે **Email ID**માંથી જરૂરી વિગત જ સુધારો. બાકીની વિગતો યથાવત્ રાખો.
3. નકશા માટે Google Mapsમાં કોલેજનું સાચું સ્થાન ખોલો. **Share → Embed a map → Copy HTML** પસંદ કરો. આપેલા લખાણમાં `src="` પછીથી આગળના અવતરણચિહ્ન સુધીની `https://www.google.com/maps/embed?...` લિંક જ **Google Maps Embed URL**માં મૂકો. આખું iframe કે ટૂંકી share link મૂકશો નહીં.
4. **Save Contact Info** દબાવો. પ્રથમ વખત **Contact information saved.** અને સુધારા પછી **Contact information updated.** દેખાઈ શકે છે.
5. **Contact Us**માં સરનામું અને નકશો, પછી હોમપેજની નીચે ફોન અને ઈમેલ તપાસો. ભૂલ થઈ હોય તો જૂની વિગતો પાછી ભરી ફરી Save કરો.

ફોન, ઈમેલ કે સરનામું ખાલી રાખવાથી સાઇટમાં પહેલેથી લખેલી જૂની માહિતી દેખાઈ શકે છે. માહિતી સંપૂર્ણપણે છુપાવવી હોય તો [ફાઇલવાળો વિભાગ](#manual-changes) જુઓ.

## Banners

**HOD → Website CMS → Banners → Add Homepage Banner**

હોમપેજના સૌથી ઉપર બદલાતા મોટા ફોટાને Banner કહે છે. એક જ જાહેરાત માટે બે કદનાં ચિત્ર તૈયાર રાખો. બંને ફાઇલ પસંદ કરવી જરૂરી છે.

| સ્ક્રીન પરનું ખાનું | ઉદાહરણ અથવા સૂચના |
| --- | --- |
| **Banner Title (English / Gujarati)** | બી.આર.એસ. અભ્યાસક્રમ |
| **Description** | ચાર વર્ષના અભ્યાસક્રમના આઠ સેમેસ્ટરની માહિતી મેળવો. |
| **Button Text** | અભ્યાસક્રમ જુઓ |
| **Button Link** | `/academics` |
| **Desktop Image** | પહોળું ચિત્ર, સૂચવેલું કદ 1920 × 800 પિક્સેલ |
| **Mobile Image** | ઊભું ચિત્ર, સૂચવેલું કદ 1080 × 1350 પિક્સેલ |

1. વિગત ભરી બંને ફોટા પસંદ કરો. અરજી માટેનું બટન હોય તો **Button Link**માં `/register` અને નોટિસ માટે `/notices` લખો.
2. **Add Banner** દબાવો. **Banner added successfully.** પછી હોમપેજ પર તીર વડે નવી સ્લાઇડ શોધો. બટન દબાવી તે સાચું પાનું ખોલે છે કે નહીં તે તપાસો.
3. **જૂનો ફોટો બદલવો હોય** તો પહેલાં નવું બેનર ઉમેરો. બંને કદમાં સાચું દેખાય પછી જૂની સ્લાઇડની કચરાપેટી દબાવો. વચ્ચે ટૂંકા સમય માટે બંને સ્લાઇડ દેખાશે.

આ સ્ક્રીન પર સીધું Edit, ક્રમ બદલવાનું કે Hide બટન નથી. ખાલી શીર્ષક, વર્ણન કે બટન માટે અગાઉથી લખેલું લખાણ દેખાઈ શકે છે. કોઈ સક્રિય બેનર ન હોય તો નમૂનાનાં કેમ્પસ ચિત્રો ફરી દેખાય છે.

## Public Faculty

**HOD → Website CMS → Faculty & Staff**

- **Linked account** વાળા Faculty અથવા Librarianને website પર મૂકવા **Show** દબાવો. **Hide** કરવાથી જાહેર યાદીમાંથી નામ દૂર થાય છે. Login ચાલુ રહે છે. ખાતામાં સુધારેલી વિગતો પાનું ફરી ખોલતાં દેખાશે.
- **Add website entry** થી ફક્ત જાહેર પાના માટે નામ, હોદ્દો અને જરૂરી હોય તો ફોટો, વિભાગ તથા લાયકાત ઉમેરો. **Show on website** પસંદ કરીને **Save website entry** દબાવો. આવી entry માટે login બનતું નથી. **Edit** કે **Remove** એ જ entry પર લાગુ પડે છે.
- **Order → Save order** વડે ક્રમ નક્કી કરો. નાનો નંબર પહેલાં આવે છે. હોમપેજ પર પ્રથમ ચાર અને **View All**માં તમામ જાહેર profiles ચકાસો. એક વ્યક્તિ માટે જૂની manual entry અને linked account બંને દેખાતા હોય તો વધારાની entryને Hide કરો.
- ખાતું બનાવવા [Faculty Accounts](#faculty-accounts) અથવા [Librarians](#library-and-public-staff) જુઓ.

## Gallery

**HOD → Website CMS → Gallery**

1. **નવું આલ્બમ** બનાવવા **Album Title**માં કાર્યક્રમનું નામ લખો. ઇચ્છો તો તારીખ અને કવર ફોટો પસંદ કરો. **Create Album** દબાવો.
2. **હાલના આલ્બમમાં ફોટા ઉમેરવા** યાદીમાં તેનું નામ પસંદ કરો. પસંદ કરેલા કાર્ડની લીલી કિનારી તપાસો. ફરી નવું આલ્બમ બનાવવાની જરૂર નથી.
3. **Album Photos → Upload Photos** દબાવી એક કે વધુ ફોટા પસંદ કરો. કવર ફોટો અને અંદરના ફોટા અલગથી પસંદ કરવાના છે. વિડિયો માટે વિકલ્પ નથી.
4. જાહેર **Gallery**માં આલ્બમ ખોલી ફોટાની સંખ્યા તપાસો. અપલોડ વચ્ચે અટકી જાય તો જે ફોટા રહી ગયા હોય એટલા જ ફરી પસંદ કરો.

**એક ખોટો ફોટો કાઢવો હોય** તો આલ્બમ ખોલીને તે ફોટા પરની કચરાપેટી દબાવો. આલ્બમના નામની બાજુની કચરાપેટી આખા આલ્બમ માટે છે. નામ અથવા કવર બદલવાનું સીધું Edit બટન નથી. ઘણા ફોટા હોય તો મૂળ આલ્બમ રાખીને ટીમની મદદ લો. કોઈ આલ્બમ ન હોય ત્યારે દેખાતા **Campus archive**ના ફોટા પ્રોજેક્ટની ફાઇલોમાં છે.

## Notices

**HOD અથવા Faculty → Notices → Publish New Notice**

1. **Notice Title** અને **Description** ગુજરાતીમાં કે અંગ્રેજીમાં લખો. પ્રકાર પસંદ કરો. **Event** માટે **Event Date** આપવી જરૂરી છે.
2. કોને બતાવવું તે જાતે તપાસો. શરૂઆતમાં **All Students + Faculty** પસંદ હોય છે.

| મારે કોને બતાવવું છે? | પસંદગી |
| --- | --- |
| વેબસાઇટ ખોલનાર દરેક વ્યક્તિને | **Public Website** |
| બધા વિદ્યાર્થીઓને | **All Students** |
| માત્ર ચોક્કસ સેમેસ્ટરને | **Selected Semesters** અને જરૂરી નંબર પર ટિક |
| માત્ર શિક્ષકોને | **All Faculty** |
| બધા વિદ્યાર્થીઓ અને શિક્ષકોને | **All Students + Faculty** |

3. જરૂર હોય તો PDF, ચિત્ર કે બહારની લિંક ઉમેરો. ખાનગી વિદ્યાર્થીની વિગતો જાહેર નોટિસમાં મૂકશો નહીં.
4. **Publish Immediately** દબાવો. જાહેર નોટિસને સાઇટના **Notices** પાનામાં તપાસો. હોમપેજ પર છેલ્લી ચાર જાહેર નોટિસો દેખાય છે.

**ઉદાહરણ** — ફક્ત સેમેસ્ટર 3 અને 5ને જાણ કરવી હોય તો **Selected Semesters** પસંદ કરો. પહેલાંથી 1 પર ટિક હોય તો કાઢી નાખો. 3 અને 5 જ પસંદ છે તેની ખાતરી કરીને પ્રકાશિત કરો.

નોટિસ માટે સીધું Edit બટન નથી. લખાણ ખોટું હોય તો સુધારેલી નોટિસ પ્રકાશિત કરીને જૂની દૂર કરો. ખોટા લોકોને ખાનગી માહિતી દેખાતી હોય તો પહેલાં ખોટી નોટિસ દૂર કરો અને HODને જાણ કરો. HOD અથવા નોટિસ બનાવનારને જ તે નોટિસ કાઢવાનો વિકલ્પ મળે છે.

## Calendar

**HOD → Calendar → Add Holiday / College Activity**

- શીર્ષક અને તારીખ ભરો. તે દિવસે હાજરી બંધ રાખવી હોય ત્યારે જ **Holiday** પસંદ કરો. સામાન્ય કાર્યક્રમ માટે **College Activity** પસંદ કરો. **Add to Calendar** દબાવો.
- **Event** તરીકે પ્રકાશિત નોટિસની તારીખ Calendarમાં ચકાસો. એક જ કાર્યક્રમ ફરી ઉમેરતાં પહેલાં તે પહેલેથી દેખાય છે કે નહીં તે જુઓ.
- જાતે ઉમેરેલી ખોટી એન્ટ્રી માટે સાચી તારીખ નોંધો, ખોટી એન્ટ્રી દૂર કરો અને સાચી ઉમેરો. નોટિસ સાથે જોડાયેલી એન્ટ્રીમાં અહીં Delete દેખાતું નથી. પહેલાં **Notices**માં મૂળ નોટિસ તપાસો.

## Faculty Accounts

**HOD → Faculty → Faculty Accounts**

| કામ | શું કરવું? |
| --- | --- |
| નવું લૉગિન | **Add Faculty** દબાવો. અટક, નામ, મધ્યનામ, લિંગ, 10 અંકનો મોબાઇલ, જોડાયાની તારીખ, અલગ username અને ઓછામાં ઓછા 8 અક્ષરનો પાસવર્ડ ભરો. **Create Faculty** દબાવો. |
| વધારાની વિગતો | બનાવતી વખતે ફોટો, ઈમેલ, જન્મતારીખ, હોદ્દો, લાયકાત, વિભાગ, અનુભવ અને રહેઠાણનું સરનામું વૈકલ્પિક છે. |
| નામ, હોદ્દો, વિભાગ કે લાયકાત સુધારવી | **Edit → Save Changes** દબાવો. Linked profile આપમેળે સુધરશે. Website-only entry માટે **Website CMS → Faculty & Staff → Edit** વાપરો. |
| શિક્ષકનો મોબાઇલ, ઈમેલ કે ખાનગી પ્રોફાઇલ ફોટો બદલવો | શિક્ષક પોતાના ખાતામાંથી **My Profile** ખોલે. [પ્રોફાઇલનાં પગલાં](#my-profile) જુઓ. |
| પાસવર્ડ ફરી સેટ કરવો | ઓળખ ખાતરી કર્યા પછી યોગ્ય ખાતા પાસે **Reset Password → Update Password** વાપરો. આ સીધો પાસવર્ડ ફેરફાર છે. પાસવર્ડ જાહેર ગ્રુપ કે READMEમાં મૂકશો નહીં. |

ફેરફાર પછી **Faculty Accounts**માં નામ ફરી તપાસો. **Mark Inactive** ખાતાની સ્થિતિ બદલે છે. ફક્ત વેબસાઇટ પરથી ફોટો હટાવવા તેનો ઉપયોગ ન કરવો.

## Semester Teachers

**ઉદાહરણ — B.R.S. Semester 3ની હાજરી નવા શિક્ષકને સોંપવી છે.**

1. HOD તરીકે **Faculty → Semester Teachers** ખોલો. શિક્ષકનું ખાતું **Active** હોવું જોઈએ.
2. **Semester Teacher Allocation** પાસે ઉપર કોર્સ પસંદ કરો. B.R.S. જ દેખાય છે તેની ખાતરી કરો.
3. **Semester 3**ની સામે હાલમાં કોનું નામ છે તે લખી રાખો. યાદીમાંથી નવા શિક્ષકનું નામ પસંદ કરો.
4. **પસંદ કરતાં જ ફેરફાર સાચવાય છે.** અલગ Save બટન નથી. **Semester 3 Teacher updated.** દેખાય પછી પાનું ફરી ખોલી તે જ કોર્સ અને નામ તપાસો.
5. નવા શિક્ષકને ફરી લૉગિન કરીને **More → Mark Attendance** અને **Manage Timetable**માં સેમેસ્ટર 3 દેખાય છે કે નહીં તે જોવા કહો. ખોટી પસંદગી થઈ હોય તો પહેલાનું નામ ફરી પસંદ કરો.

**માત્ર વિષય સોંપવો હોય** તો **Faculty → Subject Allocations** ખોલો. શિક્ષક, સેમેસ્ટર અને વિષય પસંદ કરી **Assign Subject** દબાવો. **Current Allocations**માં પરિણામ તપાસો. વિષય સોંપવાથી હાજરી ભરવાનો અધિકાર આપમેળે મળતો નથી. તે માટે ઉપરનું Semester Teachers સેટિંગ જુઓ.

## Academics

**HOD → Academics**

| કામ | પગલાં | પરિણામ ક્યાં તપાસવું? |
| --- | --- | --- |
| નવું શૈક્ષણિક વર્ષ | **Academic Years**માં વર્ષ દાખલ કરો, જેમ કે `2027-28`. **Add Year** દબાવો. | વર્ષ યાદીમાં દેખાય છે તેની ખાતરી કરો. વર્ષનું બટન દબાવવાથી તે **Current** બને છે. |
| નવો વિષય | **Subjects**માં કોર્સ, સેમેસ્ટર, વિષયનું નામ અને હોય તો **Subject Code** ભરો. **Add Subject** દબાવો. | **Faculty → Subject Allocations**માં તે સેમેસ્ટર પસંદ કરી વિષય જુઓ. |
| નવો કોર્સ | પહેલાં **Courses**માં કોર્સ પહેલેથી છે કે નહીં તે જુઓ. પછી કોડ અને પૂરું નામ ભરી **Add Course** દબાવો. | કોર્સ અને સેમેસ્ટર રજિસ્ટ્રેશનમાં ચકાસો. હાલનું ફોર્મ 4 વર્ષ અને 8 સેમેસ્ટર માટે બનાવેલું છે. |

B.R.S.માં ડિવિઝન નથી. માત્ર એક વિદ્યાર્થીનું સેમેસ્ટર બદલવા નવો કોર્સ કે વર્ષ બનાવશો નહીં. **Students → Edit Details** વાપરો. જૂના વિષયની જોડાણો કે સમયપત્રક તપાસ્યા વગર તેને કાઢશો નહીં.

## Registration

**વિદ્યાર્થી → Login → Student Login → New Student Registration**

1. નામ, જન્મતારીખ, લિંગ અને કેટેગરી ભરો. ફોટો વૈકલ્પિક છે. આપવો હોય તો JPG, JPEG, PNG અથવા WebP અને વધુમાં વધુ 2 MB રાખો.
2. કોર્સ, પ્રવેશ વર્ષ અને હાલનું સેમેસ્ટર પસંદ કરો. એનરોલમેન્ટ અને રોલ નંબરની ખબર ન હોય તો એ ખાલી રાખી શકાય છે.
3. ચાલુ ઈમેલ અને 10 અંકનો મોબાઇલ નંબર ભરો. સરનામું અને વાલીની માહિતી પૂરી કરો.
4. ઓછામાં ઓછા 8 અક્ષરનો પાસવર્ડ બે વખત દાખલ કરો. **Preview Registration**માં વિગતો તપાસી **Submit Registration** એક જ વખત દબાવો.
5. **Application ID** સાચવી રાખો. અરજી મંજૂર થયા પછી મળતો **Student ID** લૉગિનમાં વપરાય છે.

**અરજી ક્યાં પહોંચી?** **Student Login → Check Application Status** ખોલો. નોંધાયેલ ઈમેલ અથવા મોબાઇલ અને રજિસ્ટ્રેશનનો પાસવર્ડ નાખી **Check Status** દબાવો.

| દેખાતી સ્થિતિ | આગળ શું કરવું? |
| --- | --- |
| **Pending HOD Approval** | HODની સમીક્ષાની રાહ જુઓ. બીજી અરજી ન કરો. |
| **Correction Required** | HODની નોંધ વાંચો. માંગેલી વિગતો સુધારી **Resubmit Corrected Details** દબાવો. અરજી ફરી Pending બને છે. |
| **Registration Approved** | Student ID નોંધી **Go to Student Login** ખોલો. |
| **Application Rejected** | કારણ વાંચો. જરૂર પડે તો કોલેજનો સંપર્ક કર્યા પછી **Submit New Registration** વાપરો. |

## Approvals

**HOD → ફોનમાં Approvals** અથવા **Students → All Statuses → Pending**

વિદ્યાર્થી શોધી **View & Manage** ખોલો. એકસરખાં નામ હોય તો Application ID અને મોબાઇલ તપાસો. કોર્સ, સેમેસ્ટર અને સંપર્કની વિગતો કોલેજના રેકોર્ડ સાથે મળાવો.

| નિર્ણય | બટન અને આગળનું પગલું |
| --- | --- |
| વિગતો સાચી છે | **Approve & Generate ID** દબાવો. વિદ્યાર્થી **Active** યાદીમાં અને Student ID સાથે દેખાય છે તે તપાસો. |
| વિદ્યાર્થી પાસેથી સુધારો જોઈએ | **Request Correction**માં ઓછામાં ઓછું એક ખાનું પસંદ કરો. શું સુધારવું તે ટૂંકમાં લખીને **Send Correction Request** દબાવો. |
| અરજી સ્વીકારી શકાય તેમ નથી | **Reject** પસંદ કરો, જરૂરી કારણ લખો અને ચકાસ્યા પછી જ **Confirm Reject** દબાવો. માત્ર એક ટાઇપની ભૂલ માટે સુધારો મંગાવી શકાય છે. |

## Student records

**ઉદાહરણ — વિદ્યાર્થીનો રોલ નંબર 24થી 42 કરવો છે.**

1. HOD તરીકે **Students** ખોલો. **Search ID, Name, Enrollment, Mobile**માં Student ID અથવા મોબાઇલ લખો. જરૂર હોય તો કોર્સ, સેમેસ્ટર અને સ્થિતિનો ફિલ્ટર પસંદ કરો.
2. **View & Manage → Edit Details** ખોલો. વિદ્યાર્થી અને હાલનો નંબર ફરી તપાસો.
3. **Roll Number**માં `42` લખો. **Enrollment Number** અને **Student ID** અલગ ઓળખ નંબરો છે. તેમને યથાવત્ રાખો.
4. **Save Changes** દબાવો. **Student details updated.** પછી રેકોર્ડ ફરી ખોલી રોલ નંબર તપાસો.

આ જ જગ્યાએ નામ, પિતાનું નામ, Email, Mobile Number, Enrollment Number અને સેમેસ્ટર સુધારી શકાય છે. નામનાં ત્રણેય ખાનાં, માન્ય ઈમેલ અને 10 અંકનો મોબાઇલ જરૂરી છે. સંપર્ક બદલ્યા પછી વિદ્યાર્થીને તેના લૉગિનથી પ્રવેશ ચકાસવા કહો.

- **સેમેસ્ટર બદલતાં** નવું સેમેસ્ટર પસંદ કરીને Save કરો. જૂના ફિલ્ટરમાંથી વિદ્યાર્થી ગાયબ થાય તો નવું સેમેસ્ટર પસંદ કરીને તપાસો. હાજરીની નવી યાદી પણ ચકાસો.
- **અભ્યાસ પૂર્ણ થયો હોય** ત્યારે જ સક્રિય સેમેસ્ટર 8ના વિદ્યાર્થી માટે **Mark Graduated** વાપરો. આ વિદ્યાર્થીને કાઢી નાખવાનો વિકલ્પ નથી. રેકોર્ડ જળવાય છે. Graduated થયા પછી સામાન્ય Edit અને HOD પાસવર્ડ રીસેટ દેખાતા નથી. પાછું Active કરવાનું બટન આ સ્ક્રીન પર નથી.
- **રેકોર્ડની નકલ** માટે પહેલાં યોગ્ય ફિલ્ટર ચકાસો. પછી **Export Excel/CSV** અથવા **Print / PDF** પસંદ કરો. વ્યક્તિગત વિગતો જાહેરમાં શેર કરશો નહીં.

## My Profile

- **શિક્ષક** — **More → My Profile** ખોલો. નામ, સંપર્ક કે દેખાતી અન્ય વિગત સુધારી **Save Profile** દબાવો. ફોટો બદલવા **Update Photo** વાપરો. Website CMSમાં તમારું linked account જાહેર કરેલું હોય તો નવો ફોટો પાનું ફરી ખોલતાં દેખાશે.
- **સક્રિય વિદ્યાર્થી** — **My Profile**માં ઉપલબ્ધ વિગતો સુધારી **Save Profile** દબાવો. નામ, સરનામું, ગામ/શહેર, વાલીનું નામ અને ઈમેલ ચકાસો. વિદ્યાર્થી અને વાલીના બંને મોબાઇલ નંબર 10 અંકના હોવા જોઈએ. Graduated પ્રોફાઇલ વાંચવા માટે છે.
- **પોતાનો પાસવર્ડ બદલવા** — જ્યાં ઉપલબ્ધ હોય ત્યાં **Change Password → Update Password** વાપરો. પાસવર્ડ ભૂલ્યા હોય તો લૉગિન પાને **Forgot Password? → Registered Email ID → Send Reset Link** વાપરો. ઈમેલ ન નોંધાવ્યો હોય તો HODનો સંપર્ક કરો.

## Attendance

**HOD → Attendance** અથવા **સોંપાયેલ શિક્ષક → Mark Attendance**

1. કોર્સ, સેમેસ્ટર અને આજની તારીખ તપાસો. યોગ્ય વિદ્યાર્થીઓની યાદી છે તેની ખાતરી કરો.
2. દરેક વિદ્યાર્થી સામે **P** હાજર, **A** ગેરહાજર, **L** રજા અથવા **HD** અડધો દિવસ પસંદ કરો.
3. **Mark All Present** વાપરો તો ગેરહાજર અને રજા પરના વિદ્યાર્થીઓને અલગથી સુધારો. **Reset All** હાલની પસંદગીઓ સાફ કરે છે.
4. બધી એન્ટ્રી તપાસી **Submit Attendance** દબાવો. **Attendance submitted successfully.** પછી તે જ તારીખ ફરી જોઈ ખાતરી કરો.

**આજે ભૂલ થઈ હોય** તો તે જ તારીખ અને સેમેસ્ટર ખોલો. ખોટું ચિહ્ન સુધારી ફરી **Submit Attendance** કરો. એક વિદ્યાર્થી માટે એક તારીખની એક જ એન્ટ્રી અપડેટ થાય છે. અગાઉની સબમિટ થયેલી તારીખ લૉક હોય તો બદલાતી નથી. તારીખ માટે ભારતનો સમય લાગુ પડે છે. રજાના દિવસે બટન બંધ હોય તો **Calendar** તપાસો.

## Timetable

**HOD → Timetable** અથવા **સોંપાયેલ શિક્ષક → Manage Timetable**

1. **Course** અને **Semester** પસંદ કરો. જૂના પ્રકાશિત સમયપત્રકની નકલ રાખો. Draftમાં પહેલેથી કયા પિરિયડ છે તે જુઓ.
2. વિરામ બદલવો હોય તો શરૂઆત અને અંતનો સમય પસંદ કરીને **Save Break Time** દબાવો.
3. **Add Lecture to Draft**માં દિવસ, **Start Time**, **End Time**, વિષય, શિક્ષક અને **Theory** કે **Practical** પસંદ કરી **Add Lecture** દબાવો. અંતનો સમય શરૂઆત પછી હોવો જોઈએ. પિરિયડ વિરામ સાથે અથડાવો ન જોઈએ.
4. Draftમાં ખોટો પિરિયડ હોય તો **Edit Draft**માં તેની કચરાપેટીથી માત્ર તે એન્ટ્રી કાઢી સાચી ફરી ઉમેરો. **Preview**માં આખું અઠવાડિયું તપાસો.
5. બધાં પિરિયડ સાચા હોય ત્યારે જ **Publish Timetable** દબાવો. વિદ્યાર્થીના **Timetable**માં દિવસ, વિષય અને સમય તપાસો. ફક્ત Draftમાં ઉમેરવાથી પ્રકાશન પૂરું થતું નથી.

## Leave and complaints

| કામ | પગલાં |
| --- | --- |
| વિદ્યાર્થી કે શિક્ષકની રજા | **Leave** ખોલી **Full Day**, **Half Day** અથવા **Multiple Days** પસંદ કરો. તારીખ, કારણ અને જરૂરી હોય તો પુરાવો ઉમેરો. **Submit Leave** દબાવી **My Leave History** જુઓ. |
| રજા સુધારવી | Pending અરજીમાં **Edit → Save Changes** અથવા **Cancel** વાપરો. નિર્ણય થઈ ગયો હોય તો સમીક્ષા કરનારનો સંપર્ક કરો. |
| નિર્ણય લેવો | Semester Teacher પોતાના સેમેસ્ટરના વિદ્યાર્થીની અને HOD શિક્ષકની રજા તપાસે. **Approve** કે **Reject** પહેલાં નામ અને તારીખ તપાસો. |
| ફરિયાદ મોકલવી | સક્રિય વિદ્યાર્થી કે શિક્ષક **Complaints**માં વિષય અને વિગત લખી **Send Complaint** દબાવે. **My Submitted Complaints**માં તપાસે. |
| ફરિયાદ વાંચવી | HOD **Complaints → All Received Complaints** ખોલે. ફરિયાદ સાથે મોકલનારની ઓળખ દેખાય છે. |

## Manual changes

### HOD પેનલમાં વિકલ્પ ન મળે તો શું કરવું?

**પહેલાં નક્કી કરો કે ફેરફાર ક્યાં સાચવાય છે.** પેનલમાં Save કરેલું લખાણ તે પ્રોજેક્ટના ડેટાબેઝમાં સાચવાય છે. નીચેની ફાઇલોમાં કરેલા ફેરફાર પહેલાં તમારા કમ્પ્યુટર પર દેખાશે. ચાલુ વેબસાઇટ પર લાવવા ટીમે સુધારેલું વર્ઝન પ્રકાશિત કરવું પડે છે.

| શું બદલવું છે? | ક્યાં મળશે? | ધ્યાન રાખો |
| --- | --- | --- |
| કોલેજનો લોગો | `public/seal.webp` | એક જ ફાઇલ હેડર, ફૂટર, શરૂઆતની સ્ક્રીન અને કેટલીક જગ્યાએ ફોટાની જગ્યાએ દેખાય છે. |
| મૂળ કેમ્પસ ચિત્રો | `public/campus.jpg`, `public/field.jpg`, `public/gate.jpg`, `public/spinning.jpg` | પહેલાનાં ત્રણ મૂળ બેનરમાં છે. ચારેય ખાલી Galleryના archiveમાં દેખાય છે. CMSના બેનર અલગથી બદલો. |
| કોલેજનું નામ, ઉપરનું મેનુ અને નીચેની લિંક્સ | `src/components/public/PublicLayout.tsx` | સર્ચમાં દેખાતું નામ અને લૉગિનનું લખાણ પણ અલગથી તપાસો. |
| હોમપેજ પરનું સ્થિર લખાણ અને મૂળ સ્લાઇડ | `src/pages/public/HomePage.tsx` | **Website CMS → Banners**માં સક્રિય બેનર હોય તો પહેલાં ત્યાં તપાસો. |
| ઇતિહાસ, આચાર્યનો સંદેશ, મેનેજમેન્ટ, અભ્યાસક્રમ અને સુવિધાઓ | `src/pages/public/PublicInfoPages.tsx` | હોમપેજ પરનો ટૂંકો પરિચય અલગ હોઈ શકે છે. |
| ફોન નંબર ખાલી કર્યા પછી દેખાતી જૂની માહિતી | ઉપરની `PublicLayout.tsx`, `HomePage.tsx` અને `PublicInfoPages.tsx` | પહેલાં **Contact Info**માં સાચી વિગત Save કરો. |
| રંગ, ફોનની ગોઠવણી, લૉગિન દેખાવ | `src/index.css`, `src/components/auth/AuthLayout.tsx` | ટીમ પાસે ફોન અને કમ્પ્યુટર બંનેની ચકાસણી કરાવો. |
| ડેશબોર્ડનાં મેનુ અને આંકડા | `src/components/dashboards/DashboardLayout.tsx`, `src/pages/dashboards/RoleDashboards.tsx` | મેનુ છુપાવવાથી પરવાનગી બદલાતી નથી. |
| કઈ ભૂમિકાને કયું પાનું ખૂલે | `src/App.tsx`, `src/components/auth/ProtectedRoute.tsx` અને Supabaseની પરવાનગીઓ | પ્રવેશ, નવી ફરજિયાત માહિતી અને ડેટાબેઝના ફેરફાર ડેવલપરને સોંપો. |

### કોડ લખ્યા વગર લોગો બદલવાનું ઉદાહરણ

1. ZIP કાઢ્યા પછી **bms → public** ખોલો. File Explorerમાં **View → Show → File name extensions** ચાલુ રાખો.
2. જૂની `seal.webp`ની નકલ પ્રોજેક્ટની બહાર રાખો. નવો મંજૂર કરેલો લોગો ખરેખર **WebP** ફોર્મેટમાં Export કરો. ફક્ત JPGનું નામ બદલવાથી ફોર્મેટ બદલાતું નથી.
3. નવી ફાઇલને બરાબર `seal.webp` નામ આપી જૂનીની જગ્યાએ મૂકો. નામ `seal.webp.webp` ન હોય તે તપાસો.
4. **Start-BMS.cmd**થી પોર્ટલ ખોલી **Ctrl + F5** કરો. હેડર, ફૂટર અને ફોનમાં લોગો તપાસો. ખોટો દેખાય તો જૂની ફાઇલ પાછી મૂકો.
5. ટીમને આ એક ફાઇલ અને ફેરફારની નોંધ આપો. પહેલેથી બનેલી offline HTMLમાં ફોટા અંદર જ સંગ્રહાયેલા છે. તેમાં આ ફેરફાર આપમેળે દેખાશે નહીં.

### ફક્ત એક વાક્ય સુધારવું છે

સૌથી સલામત વિકલ્પ નીચેનો તૈયાર સંદેશ ટીમને મોકલવાનો છે. જાતે કરવું હોય તો પ્રોજેક્ટની નકલ પર જ કરો.

1. VS Codeમાં **File → Open Folder**થી `bms` ખોલો. **Ctrl + Shift + F** દબાવી સ્ક્રીન પરના જૂના વાક્યના થોડા શબ્દો શોધો.
2. ઉપરના કોષ્ટક પ્રમાણે યોગ્ય પાનાની ફાઇલ જ ખોલો. ઉદાહરણ તરીકે આચાર્યના સંદેશ માટે `PublicInfoPages.tsx`માં **Principal** શોધો.
3. જો વાક્ય સાદા લખાણ તરીકે દેખાતું હોય તો માત્ર તે શબ્દો બદલો. આજુબાજુના કૌંસ, અવતરણચિહ્નો, ટૅગ, લિંક્સ કે ઓળખનાં નામ અડશો નહીં. **Replace All** વાપરશો નહીં. શબ્દો ક્યાં પૂરા થાય તે ન સમજાય તો ફાઇલ બંધ કરી ટીમને મોકલો.
4. **Ctrl + S** કરીને સ્થાનિક પાનું ફરી તપાસો. ભૂલ થાય તો **Ctrl + Z** પછી ફરી Save કરો અથવા મૂળ નકલ પાછી મૂકો. ટીમ ચકાસણી કરીને પ્રકાશિત કરે પછી ચાલુ વેબસાઇટ પર ફરી જુઓ.

**ટીમને મોકલવા તૈયાર નમૂનો**

> મારે [પાનાનું નામ અથવા લિંક] પર ફેરફાર કરવો છે. હમણાં [જૂનું લખાણ અથવા ફોટો] દેખાય છે. તેની જગ્યાએ [ચોક્કસ નવું લખાણ અથવા ફાઇલ] મૂકશો. આ [બધાને / વિદ્યાર્થીને / શિક્ષકને] દેખાવું જોઈએ. ફોન અને કમ્પ્યુટર બંનેમાં ચકાસીને મને preview આપશો. બાકીનાં લખાણ અને પરવાનગીઓ યથાવત્ રાખશો.

સ્ક્રીનશૉટ મોકલતાં વિદ્યાર્થીની વ્યક્તિગત વિગતો ઢાંકો. પાસવર્ડ, OTP કે સંપૂર્ણ સેટિંગ્સ ફાઇલ મોકલવાની જરૂર નથી.

## Troubleshooting

| મુશ્કેલી | પહેલાં આ તપાસો |
| --- | --- |
| સફેદ પાનું દેખાય છે કે ટાઇપ થતું નથી | ZIP પૂરી Extract કરો. લૉગિન માટે **bms → Start-BMS.cmd**થી ખૂલેલું પાનું વાપરો. **Offline sample**માં તમે ફોર્મની ભૂલો તપાસી શકો છો. સાચી અરજી કે login માટે જોડાયેલું portal વાપરો. |
| HODનું અલગ બટન મળતું નથી | **Login → Faculty Login** ખોલો. HODનું ખાતું વાપરો. |
| Website CMS દેખાતું નથી | ખાતું HODનું છે કે નહીં અને ફોનમાં **More** ખૂલ્યું છે કે નહીં તે જુઓ. |
| ફોટો બદલ્યો છતાં જૂનો દેખાય છે | યોગ્ય જાહેર પ્રોફાઇલ કે ખાતું બદલ્યું છે તે તપાસો. પછી **Ctrl + F5** કરો. બેનર માટે ફોન અને કમ્પ્યુટરનાં બંને ચિત્રો જુઓ. |
| શિક્ષકને હાજરીનો વિકલ્પ મળતો નથી | **Faculty → Semester Teachers**માં સાચો કોર્સ અને સેમેસ્ટર પસંદ કરી નામ જુઓ. ફેરફાર પછી ફરી લૉગિન કરો. |
| હાજરીનું બટન બંધ છે | Holiday, પહેલેથી લૉક થયેલી તારીખ અને સેમેસ્ટરમાં સક્રિય વિદ્યાર્થીઓની યાદી તપાસો. |
| નોટિસ હોમપેજ પર નથી | **Public Website** પસંદ કર્યું હતું કે નહીં અને સંપૂર્ણ **Notices** યાદી તપાસો. બીજી નોટિસ તરત ન બનાવો. |
| કોર્સ કે સેમેસ્ટર ખાલી છે | **Retry** કરો. પછી **BMS_Supabase_Check.html** ખોલો. પરિણામમાં જે સેવાનું નામ અને ભૂલ દેખાય તે ટીમને જણાવો. |
| Save કર્યા પછી પરિણામ સમજાતું નથી | ફરી એ જ વિગત શોધો. એન્ટ્રી ફરી બનાવતાં પહેલાં તે સાચવાઈ છે કે નહીં ચકાસો. |
| પાસવર્ડ અથવા કોડની ભૂલ છે | કયું પાનું, કયું બટન અને ચોક્કસ સંદેશ દેખાયો તે નોંધો. લૉગિનની ગુપ્ત વિગતો આપ્યા વગર ટીમનો સંપર્ક કરો. |

---

</details>
