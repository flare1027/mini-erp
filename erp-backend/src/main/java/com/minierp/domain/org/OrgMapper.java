package com.minierp.domain.org;

import com.minierp.domain.org.OrgDtos.DeptItem;
import com.minierp.domain.org.OrgDtos.EmployeeListItem;
import com.minierp.domain.org.OrgDtos.UserOption;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface OrgMapper {

    List<DeptItem> findDeptTree();

    boolean existsDept(@Param("deptId") String deptId);

    List<EmployeeListItem> findEmployees(@Param("keyword") String keyword, @Param("deptId") String deptId,
                                         @Param("offset") long offset, @Param("size") int size);

    long countEmployees(@Param("keyword") String keyword, @Param("deptId") String deptId);

    List<UserOption> findActiveUserOptions();

    boolean existsUser(@Param("userId") String userId);

    int updateEmployee(@Param("userId") String userId, @Param("deptId") String deptId,
                       @Param("positionCode") String positionCode, @Param("phone") String phone,
                       @Param("hireDate") LocalDate hireDate, @Param("status") String status,
                       @Param("retireDate") LocalDate retireDate);

    int addRole(@Param("userId") String userId, @Param("roleCode") String roleCode);

    int removeRole(@Param("userId") String userId, @Param("roleCode") String roleCode);

    boolean hasRole(@Param("userId") String userId, @Param("roleCode") String roleCode);
}
