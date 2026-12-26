package com.minierp.domain.auth;

import com.minierp.domain.auth.dto.AuthUser;
import com.minierp.domain.auth.dto.MeResponse;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;

import java.util.List;

@Mapper
public interface UserMapper {

    boolean existsByUserId(@Param("userId") String userId);

    int insertUser(@Param("userId") String userId,
                   @Param("passwordHash") String passwordHash,
                   @Param("userName") String userName,
                   @Param("email") String email);

    int insertUserRole(@Param("userId") String userId, @Param("roleCode") String roleCode);

    int countUsersWithRole(@Param("roleCode") String roleCode);

    AuthUser findAuthUser(@Param("userId") String userId);

    List<String> findRoles(@Param("userId") String userId);

    int updateLastLogin(@Param("userId") String userId);

    MeResponse findMe(@Param("userId") String userId);

    int recordLoginFailure(@Param("userId") String userId, @Param("maxFails") int maxFails,
                           @Param("lockUntil") LocalDateTime lockUntil);
}
