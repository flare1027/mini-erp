package com.minierp.domain.expense;

import com.minierp.domain.expense.ExpenseDtos.ExpenseHeader;
import com.minierp.domain.expense.ExpenseDtos.ExpenseInsert;
import com.minierp.domain.expense.ExpenseDtos.ExpenseLine;
import com.minierp.domain.expense.ExpenseDtos.ExpenseListItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ExpenseMapper {

    int insertRequest(ExpenseInsert insert);

    int insertItem(@Param("requestId") long requestId, @Param("lineNo") int lineNo, @Param("category") String category,
                   @Param("description") String description, @Param("amount") long amount);

    int countValidCategories(@Param("categories") List<String> categories);

    List<ExpenseListItem> findRequests(@Param("userId") String userId, @Param("status") String status,
                                       @Param("offset") long offset, @Param("size") int size);

    long countRequests(@Param("userId") String userId, @Param("status") String status);

    ExpenseHeader findHeader(@Param("requestId") long requestId);

    List<ExpenseLine> findItems(@Param("requestId") long requestId);

    /** 상태가 REQUESTED일 때만 바꾼다. 0이면 이미 처리된 것. */
    int changeStatus(@Param("requestId") long requestId, @Param("status") String status,
                     @Param("approverId") String approverId, @Param("rejectReason") String rejectReason);

    int cancel(@Param("requestId") long requestId, @Param("userId") String userId);
}
