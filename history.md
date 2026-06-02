# History Log

## [2026-06-02] Loại bỏ hoàn toàn nâng cấp Premium

Loại bỏ toàn bộ màn hình, nút bấm và trạng thái liên quan đến nâng cấp tài khoản Premium. Tất cả người dùng sẽ trải nghiệm phiên bản cơ bản không còn khái niệm nâng cấp Premium hay khóa tính năng Premium.

### Added Files
- Không có

### Modified Files
- [useAppContext.tsx](file:///d:/Code/EnglishApp/src/hooks/useAppContext.tsx) (Loại bỏ `isPremium` state, hàm `purchasePremium` và các xử lý AsyncStorage liên quan)
- [AppNavigator.tsx](file:///d:/Code/EnglishApp/src/navigation/AppNavigator.tsx) (Loại bỏ import PremiumScreen, route Premium và màn hình Premium khỏi navigator)
- [ProfileScreen.tsx](file:///d:/Code/EnglishApp/src/screens/ProfileScreen.tsx) (Gỡ bỏ nút Nâng Cấp Premium và nhãn/badge "Thành viên Premium")
- [OnboardingScreen.tsx](file:///d:/Code/EnglishApp/src/screens/OnboardingScreen.tsx) (Dọn dẹp import Dimensions không dùng)

### Deleted Files
- [PremiumScreen.tsx](file:///d:/Code/EnglishApp/src/screens/PremiumScreen.tsx) (Đã xóa tệp giao diện giới thiệu/nâng cấp Premium)

### Commands Executed
- `Remove-Item d:\Code\EnglishApp\src\screens\PremiumScreen.tsx`
- `Powershell.exe -File C:\Users\Wuys\.gemini\antigravity-ide\brain\e0373083-cd17-4677-ab65-284064bd11c2\scratch\resize_icons.ps1`
- `.\gradlew clean`
- `.\gradlew assembleRelease`
- `npx tsc --noEmit`
- `npm run lint`

### Bugs Found
- Lỗi ESLint trong `OnboardingScreen.tsx` do import `Dimensions` nhưng không còn sử dụng sau khi xóa `SCREEN_WIDTH`.

### Fixes Applied
- Loại bỏ import `Dimensions` không sử dụng trong `OnboardingScreen.tsx`.

### Remaining Issues
- Không có. Biên dịch TypeScript sạch 100% không lỗi.

---

## [2026-06-02] Loại bỏ hoàn toàn đăng ký/đăng nhập

Loại bỏ toàn bộ các luồng chức năng đăng ký, đăng nhập, khôi phục mật khẩu, đăng xuất, đồng bộ đám mây và Google Sign-In, đưa ứng dụng về mô hình hoạt động offline 100%.

### Added Files
- [history.md](file:///d:/Code/EnglishApp/history.md)

### Modified Files
- [useAppContext.tsx](file:///d:/Code/EnglishApp/src/hooks/useAppContext.tsx) (Gỡ bỏ Firebase Auth, Google Sign-In, logic đồng bộ đám mây, các demo mode, làm sạch AppContextType)
- [AppNavigator.tsx](file:///d:/Code/EnglishApp/src/navigation/AppNavigator.tsx) (Xóa route Auth, xóa màn hình Auth khỏi stack điều hướng)
- [OnboardingScreen.tsx](file:///d:/Code/EnglishApp/src/screens/OnboardingScreen.tsx) (Xóa nút "Đã có tài khoản? Đăng nhập" ở welcome slide)
- [ProfileScreen.tsx](file:///d:/Code/EnglishApp/src/screens/ProfileScreen.tsx) (Xóa banner đồng bộ đám mây, xóa thông tin email, xóa nút đăng ký/đăng nhập/đăng xuất)
- [SettingsScreen.tsx](file:///d:/Code/EnglishApp/src/screens/SettingsScreen.tsx) (Xóa card thông tin cloud account và nút đăng xuất tài khoản)

### Deleted Files
- [AuthScreen.tsx](file:///d:/Code/EnglishApp/src/screens/AuthScreen.tsx) (Đã xóa tệp giao diện đăng nhập/đăng ký)

### Commands Executed
- `Remove-Item d:\Code\EnglishApp\src\screens\AuthScreen.tsx`
- `npx tsc --noEmit`
- `npm run lint`

### Bugs Found
- Lỗi ESLint trong `OnboardingScreen.tsx` do biến `navigation` không sử dụng sau khi gỡ bỏ nút Auth.
- Lỗi ESLint trong `ProfileScreen.tsx` do import `Image` và gán biến `showAlert` nhưng không sử dụng sau khi gỡ bỏ giao diện Auth/Logout.

### Fixes Applied
- Loại bỏ khai báo giải nén `navigation` dư thừa trong component `OnboardingScreen`.
- Loại bỏ import `Image` và gán biến `showAlert` không sử dụng trong `ProfileScreen.tsx`.

### Remaining Issues
- Không có.
