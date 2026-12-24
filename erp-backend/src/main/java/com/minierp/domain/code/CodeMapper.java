package com.minierp.domain.code;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CodeMapper {

    boolean existsGroup(@Param("groupCode") String groupCode);

    List<CodeDto> findActiveCodes(@Param("groupCode") String groupCode);
}
