## The Directives Folder:
This folder centralizes all the behavior that will be passed to the UI component via directives.
- Directives does access services.
- Directives are independent, so they should not depend on other directives being present in the same component to work.
- Directives usually provide logic for interacting with services.
- We can think about them as a "behavioral module" that provides some data to the UI component using it. 

Example: The "play", "pause", "skip", "return" and "stop" functionalities are examples of behaviors that should become a directive.

## The UI Folder:
This folder centralizes all of the library's UI and visuals related pieces.
- UI components do not access services directly.
- UI components are dumb. Meaning that they should only take care of the visual display and not logic/data. The logic will be inserted via Directives.
- UI components, big or small, are place here, but they rank different in relation of the root of the folder. If the component is a standalone, it is placed inside the "components" folder. If it is a component that has a lot of other children components, it will be placed inside a "features" folder.

## The Utils Folder:
This folder stores useful pieces of reusable code that can be used to execute mundane coding tasks, like mapping or filtering data.
- .map() should be placed here under the "data-map" file.
- .filters() should be placed here in the "filters" file.
- other forms of code should be placed in their own functions inside their own files.
- Functions stored here should be pure and state independent.

## The Models Folder:
This folder is used to store all models and data types like classes, interfaces, abstracts and so on.
- interfaces, abstracts and data types that are not plain classes should have their own folder.
- Data classes can be stored in the root.

## The Services Directory:
This folder organizes all of the project's services.
- A service can be used to keep track of the app's state thought Signals.
- A service must contain at least one source of truth.

Examples: The "currentSong" signal is in the "playback" service; The "currentQueue" signal is in the "queue" service; Playback interacts with Queue to request the next song. Queue interacts with Playback to play a song from the current queue. Neither of them have a copy of "currentQueue" or "currentSong".

- The less signals a service has, the better. Ideally just one, and most method are ways to interact with that signal

Example: Playlists.service have only one "TotalPLaylists" signal, but we have the "returnCurrentPlaylist" to return only the playlist currently loaded, the "returnPlaylistById" to return a specific playlist and "createPlaylist", "renamePlaylist" and "deletePlaylist" as data manipulation methods.

## The Assets folder:
This is a folder for images, gifs, color schemes and basically any static asset.

