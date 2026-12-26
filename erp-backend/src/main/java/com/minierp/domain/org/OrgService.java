package com.minierp.domain.org;

import com.minierp.common.api.PageQuery;
import com.minierp.common.api.PageResponse;
import com.minierp.common.exception.BusinessException;
import com.minierp.common.exception.ErrorCode;
import com.minierp.domain.org.OrgDtos.DeptItem;
import com.minierp.domain.org.OrgDtos.EmployeeListItem;
import com.minierp.domain.org.OrgDtos.EmployeeSearchCondition;
import com.minierp.domain.org.OrgDtos.EmployeeUpdateRequest;
import com.minierp.domain.org.OrgDtos.UserOption;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrgService {

    private static final String ADMIN = "ADMIN";

    private final OrgMapper orgMapper;

    public OrgService(OrgMapper orgMapper) {
        this.orgMapper = orgMapper;
    }

    public List<DeptItem> getDeptTree() {
        return orgMapper.findDeptTree();
    }

    public PageResponse<EmployeeListItem> searchEmployees(EmployeeSearchCondition cond) {
        PageQuery page = new PageQuery(cond.page() == null ? 1 : cond.page(), cond.size() == null ? 20 : cond.size());
        List<EmployeeListItem> content = orgMapper.findEmployees(cond.keyword(), cond.deptId(), page.offset(), page.size());
        long total = orgMapper.countEmployees(cond.keyword(), cond.deptId());
        return PageResponse.of(content, page, total);
    }

    public List<UserOption> getUserOptions() {
        return orgMapper.findActiveUserOptions();
    }

    @Transactional
    public void updateEmployee(String loginUserId, String userId, EmployeeUpdateRequest req) {
        if (!orgMapper.existsUser(userId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "사원을 찾을 수 없습니다.");
        }
        if (req.deptId() != null && !req.deptId().isBlank() && !orgMapper.existsDept(req.deptId())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT, "부서가 올바르지 않습니다.");
        }
        // 관리자가 자기 권한을 빼거나 자기 계정을 잠그면 아무도 관리할 수 없게 될 수 있어 막는다.
        if (loginUserId.equals(userId) && (!req.admin() || !"ACTIVE".equals(req.status()))) {
            throw new BusinessException(ErrorCode.INVALID_STATE, "본인의 관리자 권한이나 재직 상태는 바꿀 수 없습니다.");
        }
        orgMapper.updateEmployee(userId, blankToNull(req.deptId()), blankToNull(req.positionCode()),
                blankToNull(req.phone()), req.hireDate(), req.status() == null ? "ACTIVE" : req.status());
        if (req.admin()) {
            orgMapper.addRole(userId, ADMIN);
        } else {
            orgMapper.removeRole(userId, ADMIN);
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s;
    }
}
