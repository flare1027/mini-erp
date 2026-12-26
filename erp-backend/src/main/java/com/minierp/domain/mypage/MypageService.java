package com.minierp.domain.mypage;

import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.mypage.MypageDtos.MyActivity;
import com.minierp.domain.mypage.MypageDtos.MyProfile;
import com.minierp.domain.mypage.MypageDtos.PasswordChange;
import com.minierp.domain.mypage.MypageDtos.ProfileUpdate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class MypageService {

    private final MypageMapper mypageMapper;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    public MypageService(MypageMapper mypageMapper, PasswordEncoder passwordEncoder, Clock clock) {
        this.mypageMapper = mypageMapper;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
    }

    public MyProfile profile(String userId) {
        return mypageMapper.findProfile(userId);
    }

    public MyActivity activity(String userId) {
        LocalDate today = LocalDate.now(clock);
        return mypageMapper.findActivity(userId, today.withDayOfYear(1), today.withDayOfMonth(1));
    }

    @Transactional
    public void updateProfile(String userId, ProfileUpdate req) {
        mypageMapper.updateProfile(userId, req.userName().trim(), blankToNull(req.email()), blankToNull(req.phone()));
    }

    @Transactional
    public void changePassword(String userId, PasswordChange req) {
        if (!passwordEncoder.matches(req.currentPassword(), mypageMapper.findPasswordHash(userId))) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "현재 비밀번호가 일치하지 않습니다.");
        }
        if (req.currentPassword().equals(req.newPassword())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "새 비밀번호가 현재 비밀번호와 같습니다.");
        }
        mypageMapper.updatePassword(userId, passwordEncoder.encode(req.newPassword()));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
