# ChangeLog

# 2.0.16
- Include the installed SDK version and endpoint source in the User-Agent of generated OpenAPI clients.
- Use non-blocking `await DaraCore.sleep_async(...)` for asynchronous retry backoff so the event loop remains responsive and cancellation is honored.

# 2.0.15
- Fixed `$Error.message` codegen to avoid accessing non-existent `Exception.message` in Python 3.

# 2.0.14
- Fixed inner module import path to use snake_case for exported dara filenames.

# 2.0.12
- Fixed the catch id error.

# 2.0.10
- Upgrade the sse function generate function.

# 2.0.9
- Fixed the arr & map init error in from map

# 2.0.8
- Optimized the directory structure of models

# 2.0.7
- Fixed the FileField from.

# 2.0.6
- Fixed the from map init submodel name.

# 2.0.5
- Add the model generate config.
- Fixed the model validate function error. 

# 2.0.4
- Fixed the writable & readable assert logic.

# 2.0.3
- Optimized the directory structure of models and exceptions.

# 2.0.2
- Fixed the to_map & from_map

# 2.0.1
- Fixed the Inner Import & Export

# 2.0.0
- Upgrade By Darbaonba V2
