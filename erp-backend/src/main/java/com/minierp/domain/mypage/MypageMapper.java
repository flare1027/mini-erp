package com.minierp.domain.mypage;

import com.minierp.domain.mypage.MypageDtos.MyActivity;
import com.minierp.domain.mypage.MypageDtos.MyProfile;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;

@Mapper
public interface MypageMapper {

    MyProfile findProfile(@Param("userId") String userId);

    MyActivity findActivity(@Param("userId") String userId, @Param("yearStart") LocalDate yearStart,
                            @Param("monthStart") LocalDate monthStart);

    int updateProfile(@Param("userId") String userId, @Param("userName") String userName,
                      @Param("email") String email, @Param("phone") String phone);

    String findPasswordHash(@Param("userId") String userId);

    int updatePassword(@Param("userId") String userId, @Param("passwordHash") String passwordHash);
}
