package com.minierp.domain.mypage;

import com.minierp.common.api.ApiResponse;
import com.minierp.config.security.CurrentUser;
import com.minierp.domain.mypage.MypageDtos.MyActivity;
import com.minierp.domain.mypage.MypageDtos.MyProfile;
import com.minierp.domain.mypage.MypageDtos.PasswordChange;
import com.minierp.domain.mypage.MypageDtos.ProfileUpdate;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mypage")
public class MypageController {

    private final MypageService mypageService;

    public MypageController(MypageService mypageService) {
        this.mypageService = mypageService;
    }

    @GetMapping
    public ApiResponse<MyProfile> profile() {
        return ApiResponse.ok(mypageService.profile(CurrentUser.get().userId()));
    }

    @GetMapping("/activity")
    public ApiResponse<MyActivity> activity() {
        return ApiResponse.ok(mypageService.activity(CurrentUser.get().userId()));
    }

    @PutMapping("/profile")
    public ApiResponse<Void> updateProfile(@Valid @RequestBody ProfileUpdate req) {
        mypageService.updateProfile(CurrentUser.get().userId(), req);
        return ApiResponse.ok();
    }

    @PutMapping("/password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody PasswordChange req) {
        mypageService.changePassword(CurrentUser.get().userId(), req);
        return ApiResponse.ok();
    }
}
