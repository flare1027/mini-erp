package com.minierp.domain.system;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface HealthMapper {

    @Select("SELECT 1 FROM DUAL")
    int ping();
}
